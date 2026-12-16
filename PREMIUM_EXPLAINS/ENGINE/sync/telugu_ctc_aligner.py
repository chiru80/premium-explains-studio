"""Free Offline Telugu CTC Forced Aligner for PREMIUM EXPLAINS V4.1.
Uses cached local HuggingFace model `anuragshas/wav2vec2-large-xlsr-53-telugu` +
`torchaudio.functional.forced_align` bounded inside verified RMS speech islands.

Computes linear per-word CTC probability exp(mean_log_prob), tracks every
target index monotonically across CTC frames (fixing merge_tokens collapse on
geminate Telugu consonants), verifies speech RMS energy inside every word window
to block premature highlights on silence, and cleanly falls back to sentence-level
highlighting when an island fails word-level confidence/energy checks.
"""
from __future__ import annotations

import json
import math
import re
import unicodedata
import wave
from pathlib import Path
import numpy as np

MODEL_ID = "anuragshas/wav2vec2-large-xlsr-53-telugu"

PUNCT_RE = re.compile(r"[.,…—?!\-\"'()\[\]:;/\\|]+")
LOANWORD_SOFT_MAP = {
    "ఝ": "జ",
    "ఙ": "న",
    "ౘ": "చ",
    "ౙ": "జ",
    "౦": "0",
}


def clean_word_for_ctc(word: str, vocab: dict[str, int]) -> list[int]:
    w = unicodedata.normalize("NFC", PUNCT_RE.sub("", word))
    out: list[int] = []
    for ch in w:
        ch = LOANWORD_SOFT_MAP.get(ch, ch)
        if ch in vocab:
            out.append(vocab[ch])
    return out


def align_path_to_targets(
    path_ids: list[int],
    frame_logps: list[float],
    flat_targets: list[int],
    blank_id: int,
) -> list[tuple[int, int, float]] | None:
    """Map CTC frame sequence directly to each target token index 0..L-1 cleanly.
    Returns list of (start_frame, end_frame, linear_prob) per target token, or None if unmatched."""
    L = len(flat_targets)
    T = len(path_ids)
    if L == 0 or T == 0:
        return None

    spans: list[tuple[int, int, float]] = []
    ti = 0
    f = 0
    while f < T and ti < L:
        tok = path_ids[f]
        if tok == blank_id:
            f += 1
            continue
        if tok == flat_targets[ti]:
            f0 = f
            lps = []
            while f < T and path_ids[f] == tok:
                lps.append(frame_logps[f])
                f += 1
            spans.append((f0, f, float(math.exp(sum(lps) / max(1, len(lps))))))
            ti += 1
        else:
            # Should not happen on valid forced_align path unless repeated char without blank
            return None

    return spans if len(spans) == L else None


def load_wav_16k(wav_path: Path) -> tuple[np.ndarray, int, np.ndarray, int]:
    import torch
    import torchaudio

    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        nch = w.getnchannels()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if nch == 2:
            pcm = pcm.reshape(-1, 2).mean(axis=1)

    t_wav = torch.from_numpy(pcm).unsqueeze(0)
    t_16k = torchaudio.functional.resample(t_wav, sr, 16000) if sr != 16000 else t_wav
    return pcm, sr, t_16k.squeeze(0).numpy(), 16000


def align_islands_telugu_ctc(
    wav_path: Path,
    islands: list[tuple[float, float]],
    island_texts: list[str],
    min_mean_prob: float = 0.25,
    min_word_prob: float = 0.05,
) -> list[dict]:
    import torch
    import torchaudio
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

    assert len(islands) == len(island_texts)
    proc = Wav2Vec2Processor.from_pretrained(MODEL_ID, local_files_only=True)
    model = Wav2Vec2ForCTC.from_pretrained(MODEL_ID, local_files_only=True)
    model.eval()

    vocab = proc.tokenizer.get_vocab()
    blank_id = proc.tokenizer.pad_token_id
    delim_id = vocab.get("|", 30)

    pcm_orig, sr_orig, wav16, sr16 = load_wav_16k(wav_path)
    total_sec = len(pcm_orig) / sr_orig

    hop = int(sr_orig * 0.01)
    rms10 = np.sqrt(np.mean(pcm_orig[: len(pcm_orig) // hop * hop].reshape(-1, hop) ** 2, axis=1))
    db10 = 20.0 * np.log10(np.maximum(rms10, 1e-6))

    results: list[dict] = []

    with torch.no_grad():
        for idx, ((st, en), text) in enumerate(zip(islands, island_texts)):
            prev_en = islands[idx - 1][1] if idx > 0 else 0.0
            next_st = islands[idx + 1][0] if idx + 1 < len(islands) else total_sec
            pad_l = min(0.06, max(0.0, (st - prev_en) * 0.4))
            pad_r = min(0.06, max(0.0, (next_st - en) * 0.4))

            win_s = max(0.0, st - pad_l)
            win_e = min(total_sec, en + pad_r)
            seg16 = wav16[int(round(win_s * sr16)) : int(round(win_e * sr16))]

            words = text.strip().split()
            word_toks: list[list[int]] = [clean_word_for_ctc(w, vocab) for w in words]

            flat_targets: list[int] = []
            word_ranges: list[tuple[int, int]] = []
            for toks in word_toks:
                if not toks:
                    word_ranges.append((-1, -1))
                    continue
                if flat_targets:
                    flat_targets.append(delim_id)
                t0 = len(flat_targets)
                flat_targets.extend(toks)
                t1 = len(flat_targets) - 1
                word_ranges.append((t0, t1))

            win_dur = len(seg16) / sr16
            inputs = proc(seg16, sampling_rate=16000, return_tensors="pt")
            logits = model(inputs.input_values).logits
            log_probs = torch.log_softmax(logits, dim=-1)
            T = log_probs.shape[1]
            stride = win_dur / max(1, T)

            fallback_reason = None
            aligned_words: list[dict] = []
            mean_prob = 0.0

            if len(flat_targets) == 0 or T < len(flat_targets):
                fallback_reason = "insufficient_frames_for_targets"
            else:
                targets_t = torch.tensor([flat_targets], dtype=torch.int32)
                path, scores = torchaudio.functional.forced_align(log_probs, targets_t, blank=blank_id)
                path_list = path[0].tolist()
                score_list = scores[0].tolist()

                mapped = align_path_to_targets(path_list, score_list, flat_targets, blank_id)
                if mapped is None:
                    fallback_reason = "ctc_target_backtrack_mismatch"
                else:
                    probs_list = []
                    for wi, (w_txt, (t0, t1)) in enumerate(zip(words, word_ranges)):
                        if t0 < 0:
                            continue
                        w_spans = mapped[t0 : t1 + 1]
                        f0 = w_spans[0][0]
                        f1 = w_spans[-1][1]
                        ws = round(max(st, min(en, win_s + f0 * stride)), 3)
                        we = round(max(ws + 0.05, min(en + 0.03, win_s + f1 * stride)), 3)
                        w_prob = float(np.mean([sp[2] for sp in w_spans]))
                        probs_list.append(w_prob)

                        # Trim premature silence onset if CTC starts before speech rises above -38 dB
                        r0 = max(0, int(round(ws * 100)))
                        r1 = min(len(db10), max(r0 + 1, int(round(we * 100))))
                        peak_db = float(np.max(db10[r0:r1]))
                        for rk in range(r0, r1):
                            if db10[rk] > -38.0:
                                trimmed_s = round(rk * 0.01, 3)
                                if trimmed_s - ws > 0.04 and trimmed_s < we - 0.05:
                                    ws = trimmed_s
                                break

                        aligned_words.append({
                            "t": w_txt,
                            "s": ws,
                            "e": we,
                            "ctc_prob": round(w_prob, 4),
                            "peak_db": round(peak_db, 1),
                        })

                    # Clamp neighbor word boundaries cleanly without skipping silence gaps
                    for k in range(1, len(aligned_words)):
                        if aligned_words[k]["s"] < aligned_words[k - 1]["e"]:
                            mid = round((aligned_words[k]["s"] + aligned_words[k - 1]["e"]) * 0.5, 3)
                            aligned_words[k - 1]["e"] = max(aligned_words[k - 1]["s"] + 0.05, mid)
                            aligned_words[k]["s"] = aligned_words[k - 1]["e"]
                            if aligned_words[k]["e"] <= aligned_words[k]["s"]:
                                aligned_words[k]["e"] = round(aligned_words[k]["s"] + 0.05, 3)

                    mean_prob = float(np.mean(probs_list)) if probs_list else 0.0
                    min_p = min(probs_list) if probs_list else 0.0
                    low_db_words = [aw["t"] for aw in aligned_words if aw["peak_db"] < -40.0]
                    if mean_prob < min_mean_prob:
                        fallback_reason = f"low_mean_prob({mean_prob:.3f}<{min_mean_prob})"
                    elif min_p < min_word_prob and len(words) > 1:
                        fallback_reason = f"low_word_prob({min_p:.3f}<{min_word_prob})"
                    elif low_db_words:
                        fallback_reason = f"silence_jump_detected({','.join(low_db_words)})"

            mode = "ctc_word_verified" if fallback_reason is None else "sentence_fallback"
            results.append({
                "island_id": idx + 1,
                "start": st,
                "end": en,
                "text": text,
                "alignment_mode": mode,
                "mean_prob": round(mean_prob, 4),
                "fallback_reason": fallback_reason,
                "words": aligned_words,
            })

    return results


if __name__ == "__main__":
    val_wav = Path(r"c:\Users\HP\Desktop\3D Videos\PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL\AUDIO\narration_1x_val.wav")
    timings_p = Path(r"c:\Users\HP\Desktop\3D Videos\PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL\AUDIO\scene-timings.json")
    data = json.loads(timings_p.read_text(encoding="utf-8"))
    isl_bounds = [(it["start"], it["end"]) for it in data["islands"]]
    isl_texts = [it["telugu"] for it in data["islands"]]
    res = align_islands_telugu_ctc(val_wav, isl_bounds, isl_texts)
    verified = sum(1 for r in res if r["alignment_mode"] == "ctc_word_verified")
    fallback = len(res) - verified
    print(f"Telugu CTC Forced Alignment Summary: {verified}/{len(res)} ctc_word_verified | {fallback} sentence_fallback", flush=True)
    out_p = val_wav.parent / "telugu_alignment_report.json"
    out_p.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
    for r in res:
        tag = "OK" if r["alignment_mode"] == "ctc_word_verified" else f"FB({r['fallback_reason']})"
        wstr = " | ".join(f"{w['t']}[{w['s']:.2f}-{w['e']:.2f},p={w['ctc_prob']:.2f}]" for w in r["words"])
        print(f"  #{r['island_id']:02d} {tag:34s} mp={r['mean_prob']:.2f} | {wstr}", flush=True)

"""audio_analyzer — Authoritative Telugu Voiceover Acoustic + WhisperX/Whisper Analyzer.

Combines:
1. ffprobe exact audio metadata & duration
2. ffmpeg silencedetect + 10ms RMS energy envelope speech-island extraction
3. Optional WhisperX Telugu forced alignment (anuragshas/wav2vec2-large-xlsr-53-telugu)
   or faster-whisper VAD speech segmentation
4. Authoritative Telugu script preservation (never replaced by noisy ASR output)
5. Acoustic-guided sentence/clause boundary snapping & explicit confidence flags
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np


def run_cmd(cmd: list[str], timeout: int = 120) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=timeout)


def probe_audio(audio_path: Path) -> dict[str, Any]:
    """Extract exact duration, sample rate, channels, codec via ffprobe."""
    out = run_cmd([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,bit_rate:stream=codec_name,sample_rate,channels",
        "-of", "json", str(audio_path),
    ]).stdout
    data = json.loads(out)
    fmt = data.get("format", {})
    stream = (data.get("streams") or [{}])[0]
    return {
        "path": str(audio_path),
        "duration": round(float(fmt.get("duration", 0.0)), 6),
        "bit_rate": int(fmt.get("bit_rate", 0) or 0),
        "codec": stream.get("codec_name", "unknown"),
        "sample_rate": int(stream.get("sample_rate", 48000) or 48000),
        "channels": int(stream.get("channels", 1) or 1),
    }


def ensure_pcm_wav(audio_path: Path, out_wav: Path, sample_rate: int = 48000) -> Path:
    """Convert any audio input to mono 16-bit PCM WAV for frame-exact envelope analysis."""
    if audio_path.suffix.lower() == ".wav":
        with wave.open(str(audio_path), "rb") as w:
            if w.getnchannels() == 1 and w.getsampwidth() == 2:
                return audio_path
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    run_cmd([
        "ffmpeg", "-y", "-v", "error", "-i", str(audio_path),
        "-ar", str(sample_rate), "-ac", "1", "-c:a", "pcm_s16le", str(out_wav),
    ])
    return out_wav


def detect_silences_ffmpeg(audio_path: Path, noise_db: str = "-38dB", min_dur: float = 0.16) -> list[dict[str, float]]:
    """Run ffmpeg silencedetect and return silence intervals."""
    proc = subprocess.run(
        [
            "ffmpeg", "-i", str(audio_path),
            "-af", f"silencedetect=noise={noise_db}:d={min_dur}",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=False,
    )
    stderr = proc.stderr or ""
    silences: list[dict[str, float]] = []
    cur_start: float | None = None
    for line in stderr.splitlines():
        m_start = re.search(r"silence_start:\s*([0-9.]+)", line)
        m_end = re.search(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", line)
        if m_start:
            cur_start = float(m_start.group(1))
        elif m_end and cur_start is not None:
            s_end = float(m_end.group(1))
            s_dur = float(m_end.group(2))
            silences.append({
                "start": round(cur_start, 4),
                "end": round(s_end, 4),
                "duration": round(s_dur, 4),
                "midpoint": round((cur_start + s_end) * 0.5, 4),
            })
            cur_start = None
    return silences


def compute_rms_envelope(wav_path: Path, hop_sec: float = 0.01) -> tuple[np.ndarray, int]:
    """Compute 10ms RMS amplitude envelope from mono 16-bit PCM WAV."""
    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    hop = max(1, int(round(sr * hop_sec)))
    n_hops = len(raw) // hop
    if n_hops == 0:
        return np.zeros(1, dtype=np.float64), sr
    frames = raw[: n_hops * hop].reshape(n_hops, hop)
    rms = np.sqrt(np.mean(frames * frames, axis=1)).astype(np.float64)
    return rms, sr


def extract_speech_islands(
    silences: list[dict[str, float]],
    total_duration: float,
    min_speech_dur: float = 0.20,
) -> list[dict[str, float]]:
    """Invert silence intervals into contiguous speech islands."""
    islands: list[dict[str, float]] = []
    cursor = 0.0
    for sil in sorted(silences, key=lambda x: x["start"]):
        if sil["start"] - cursor >= min_speech_dur:
            islands.append({
                "index": len(islands),
                "start": round(cursor, 4),
                "end": round(sil["start"], 4),
                "duration": round(sil["start"] - cursor, 4),
            })
        cursor = max(cursor, sil["end"])
    if total_duration - cursor >= min_speech_dur:
        islands.append({
            "index": len(islands),
            "start": round(cursor, 4),
            "end": round(total_duration, 4),
            "duration": round(total_duration - cursor, 4),
        })
    return islands


def parse_telugu_script_md(script_path: Path) -> list[dict[str, Any]]:
    """Parse authoritative scene/sentence table from TELUGU_SCRIPT.md or JSON."""
    if script_path.suffix.lower() == ".json":
        data = json.loads(script_path.read_text(encoding="utf-8"))
        return data.get("scenes", data) if isinstance(data, dict) else data

    text = script_path.read_text(encoding="utf-8")
    rows: list[dict[str, Any]] = []
    # Match Markdown table rows: | **01** | `00.00–06.95s` | Title | Telugu narration |
    for line in text.splitlines():
        line = line.strip()
        if not line.startswith("|"):
            continue
        parts = [p.strip() for p in line.strip("|").split("|")]
        if len(parts) < 4:
            continue
        sid_clean = re.sub(r"[*`\s]", "", parts[0])
        if not re.fullmatch(r"\d{1,3}", sid_clean):
            continue
        sid = sid_clean.zfill(2)
        time_raw = parts[1].replace("`", "").replace("s", "").strip()
        m_time = re.match(r"([0-9.]+)\s*[–-]\s*([0-9.]+)", time_raw)
        est_start = float(m_time.group(1)) if m_time else None
        est_end = float(m_time.group(2)) if m_time else None
        title = parts[2].strip()
        narration = parts[3].strip()
        # Split into individual spoken sentences/clauses preserving Telugu danda/periods/question marks
        clauses = split_telugu_sentences(narration)
        rows.append({
            "scene_id": sid,
            "title": title,
            "narration_text": narration,
            "clauses": clauses,
            "reference_start": est_start,
            "reference_end": est_end,
        })
    return rows


def split_telugu_sentences(text: str) -> list[str]:
    """Split Telugu paragraph into meaningful sentence units while keeping punctuation."""
    parts = re.split(r"(?<=[.?!।])\s+", text.strip())
    return [p.strip() for p in parts if p.strip()]


def phonetic_weight(word: str) -> float:
    """Estimate relative spoken duration weight for Telugu/Tenglish tokens."""
    clean = re.sub(r"[.,…—?!\-\"']", "", word)
    s = 0.0
    for ch in clean:
        o = ord(ch)
        # Telugu combining vowel signs / virama take less time than base consonants
        s += 0.28 if (0x0C3E <= o <= 0x0C4D or 0x0C01 <= o <= 0x0C03) else 1.0
    if re.search(r"\d", word):
        s += 3.5
    return max(1.4, s)


def align_words_acoustically(
    text: str,
    start_t: float,
    end_t: float,
    rms: np.ndarray,
    hop_sec: float = 0.01,
) -> list[dict[str, Any]]:
    """Align words to actual RMS acoustic energy inside [start_t, end_t] without inventing silent spans."""
    words = [w for w in text.strip().split() if w]
    if not words:
        return []
    i0 = max(0, int(round(start_t / hop_sec)))
    i1 = min(len(rms), max(i0 + 2, int(round(end_t / hop_sec))))
    seg_rms = np.clip(rms[i0:i1], 0.008, None)
    cdf = np.cumsum(seg_rms)
    cdf = cdf / cdf[-1]
    t_grid = np.linspace(start_t, end_t, len(cdf))

    weights = np.array([phonetic_weight(w) for w in words], dtype=np.float64)
    cum_w = np.concatenate([[0.0], np.cumsum(weights) / np.sum(weights)])

    aligned = []
    for idx, word in enumerate(words):
        w_start = float(np.interp(cum_w[idx], np.concatenate([[0.0], cdf]), np.concatenate([[start_t], t_grid])))
        w_end = float(np.interp(cum_w[idx + 1], np.concatenate([[0.0], cdf]), np.concatenate([[start_t], t_grid])))
        w_end = max(round(w_start + 0.06, 3), round(w_end, 3))
        aligned.append({
            "word": word,
            "start": round(w_start, 3),
            "end": min(round(end_t, 3), w_end),
            "source": "acoustic_rms_weighted",
            "confidence": "medium",
        })
    return aligned


def try_whisperx_align(
    wav_path: Path,
    segments: list[dict[str, Any]],
    timeout: int = 45,
) -> dict[str, Any]:
    """Attempt WhisperX Telugu wav2vec2 alignment via uvx offline cache; return status cleanly on failure/timeout."""
    payload = json.dumps(segments, ensure_ascii=False)
    py_code = (
        "import json, sys, whisperx; "
        f"audio = whisperx.load_audio({str(wav_path)!r}); "
        "model_a, meta = whisperx.load_align_model(language_code='te', device='cpu'); "
        f"segs = json.loads({payload!r}); "
        "res = whisperx.align(segs, model_a, meta, audio, 'cpu', return_char_alignments=False); "
        "print(json.dumps(res, ensure_ascii=False))"
    )
    try:
        proc = subprocess.run(
            ["uvx", "--offline", "--with", "whisperx", "python", "-u", "-c", py_code],
            capture_output=True, text=True, timeout=timeout, encoding="utf-8",
        )
        if proc.returncode == 0 and proc.stdout.strip():
            # Last JSON block in stdout
            txt = proc.stdout.strip()
            idx = txt.find("{")
            if idx >= 0:
                parsed = json.loads(txt[idx:])
                return {"available": True, "model": "anuragshas/wav2vec2-large-xlsr-53-telugu", "result": parsed}
        return {"available": False, "reason": (proc.stderr or "whisperx non-zero exit")[-400:]}
    except Exception as exc:
        return {"available": False, "reason": str(exc)}


def run_faster_whisper_vad(wav_path: Path) -> dict[str, Any]:
    """Run faster-whisper VAD/segmentation for speech-boundary verification (ignoring noisy ASR text)."""
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel("base", device="cpu", compute_type="int8")
        segs, info = model.transcribe(str(wav_path), language="te", vad_filter=True)
        raw_segs = [
            {"start": round(s.start, 3), "end": round(s.end, 3), "asr_preview": s.text.strip()}
            for s in segs
        ]
        return {"available": True, "language": info.language, "duration": round(info.duration, 4), "segments": raw_segs}
    except Exception as exc:
        return {"available": False, "reason": str(exc)}


def match_scenes_to_speech_islands(
    script_rows: list[dict[str, Any]],
    islands: list[dict[str, float]],
    silences: list[dict[str, float]],
    rms: np.ndarray,
    total_duration: float,
    fps: int = 30,
) -> list[dict[str, Any]]:
    """Map authoritative script scenes and clauses onto real acoustic speech islands."""
    total_frames = int(round(total_duration * fps))

    # Group speech islands onto each script scene using reference windows or phonetic proportion
    has_refs = all(r.get("reference_start") is not None and r.get("reference_end") is not None for r in script_rows)
    if not has_refs:
        weights = [sum(phonetic_weight(w) for w in r["narration_text"].split()) for r in script_rows]
        tot_w = max(1.0, sum(weights))
        cur = 0.0
        for r, w in zip(script_rows, weights):
            span = (w / tot_w) * total_duration
            r["reference_start"] = round(cur, 3)
            r["reference_end"] = round(cur + span, 3)
            cur += span

    # Assign each speech island to the scene with max temporal overlap against reference window
    scene_islands: list[list[dict[str, float]]] = [[] for _ in script_rows]
    for isl in islands:
        best_idx = 0
        best_ov = -1.0
        mid = (isl["start"] + isl["end"]) * 0.5
        for idx, r in enumerate(script_rows):
            rs, re_ = r["reference_start"], r["reference_end"]
            ov = max(0.0, min(isl["end"], re_) - max(isl["start"], rs))
            if ov > best_ov or (ov == best_ov and rs <= mid <= re_):
                best_ov = ov
                best_idx = idx
        scene_islands[best_idx].append(isl)

    analyzed_scenes: list[dict[str, Any]] = []
    for idx, r in enumerate(script_rows):
        assigned = scene_islands[idx]
        if assigned:
            voice_start = assigned[0]["start"]
            voice_end = assigned[-1]["end"]
            confidence = "high"
            needs_review = False
        else:
            voice_start = float(r["reference_start"])
            voice_end = float(r["reference_end"])
            confidence = "low"
            needs_review = True

        # Map clauses onto assigned speech islands proportionally or 1-to-1 when counts match
        clauses_data: list[dict[str, Any]] = []
        clauses = r["clauses"]
        if len(clauses) == len(assigned) and len(clauses) > 0:
            for c_idx, (c_text, isl) in enumerate(zip(clauses, assigned)):
                words = align_words_acoustically(c_text, isl["start"], isl["end"], rms)
                clauses_data.append({
                    "clause_id": f"{r['scene_id']}_{chr(97 + c_idx)}",
                    "text": c_text,
                    "voice_start": isl["start"],
                    "voice_end": isl["end"],
                    "alignment_method": "exact_speech_island_1to1",
                    "confidence": "high",
                    "words": words,
                })
        else:
            # Distribute clauses across the scene's speech span weighted by phonetic length, snapping to internal pauses if present
            c_weights = [sum(phonetic_weight(w) for w in c.split()) for c in clauses]
            tot_cw = max(1.0, sum(c_weights))
            span = max(0.2, voice_end - voice_start)
            c_cur = voice_start
            for c_idx, (c_text, cw) in enumerate(zip(clauses, c_weights)):
                c_end = voice_end if c_idx == len(clauses) - 1 else round(c_cur + span * (cw / tot_cw), 4)
                # Snap boundary to nearest speech island edge within +-0.45s if available
                if c_idx < len(clauses) - 1 and len(assigned) > 1:
                    edges = [isl["end"] for isl in assigned[:-1]]
                    nearest = min(edges, key=lambda e: abs(e - c_end))
                    if abs(nearest - c_end) <= 0.65:
                        c_end = nearest
                        next_isl = next((isl for isl in assigned if isl["start"] >= nearest), None)
                        next_start = next_isl["start"] if next_isl else c_end
                    else:
                        next_start = c_end
                else:
                    next_start = c_end
                words = align_words_acoustically(c_text, c_cur, c_end, rms)
                clauses_data.append({
                    "clause_id": f"{r['scene_id']}_{chr(97 + c_idx)}",
                    "text": c_text,
                    "voice_start": round(c_cur, 4),
                    "voice_end": round(c_end, 4),
                    "alignment_method": "acoustic_island_snapped" if len(assigned) > 1 else "rms_phonetic_weighted",
                    "confidence": "medium" if len(clauses) > 1 and len(assigned) == 1 else "high",
                    "words": words,
                })
                c_cur = next_start

        analyzed_scenes.append({
            "scene_id": r["scene_id"],
            "title": r["title"],
            "narration_text": r["narration_text"],
            "voice_start": round(voice_start, 4),
            "voice_end": round(voice_end, 4),
            "speech_duration": round(voice_end - voice_start, 4),
            "speech_islands": assigned,
            "clauses": clauses_data,
            "confidence": confidence,
            "needs_review": needs_review,
        })

    # Compute silence-midpoint scene boundaries snapped to integer frames
    for idx, sc in enumerate(analyzed_scenes):
        if idx == 0:
            sc["window_start_frame"] = 0
        else:
            prev = analyzed_scenes[idx - 1]
            gap_mid = (prev["voice_end"] + sc["voice_start"]) * 0.5
            # Snap inside [prev.voice_end, sc.voice_start] at integer frame
            frame_mid = int(round(gap_mid * fps))
            min_f = int(np.ceil(prev["voice_end"] * fps))
            max_f = int(np.floor(sc["voice_start"] * fps))
            if min_f <= max_f:
                frame_mid = max(min_f, min(max_f, frame_mid))
            prev["window_end_frame"] = frame_mid
            prev["window_end"] = round(frame_mid / fps, 6)
            sc["window_start_frame"] = frame_mid
        sc["window_start"] = round(sc["window_start_frame"] / fps, 6)

    if analyzed_scenes:
        analyzed_scenes[-1]["window_end_frame"] = total_frames
        analyzed_scenes[-1]["window_end"] = round(total_frames / fps, 6)

    return analyzed_scenes


def analyze_audio(
    episode_dir: Path,
    audio_path: Path,
    script_path: Path,
    fps: int = 30,
    noise_db: str = "-38dB",
    min_silence: float = 0.16,
    use_whisperx: bool = True,
    use_faster_whisper: bool = False,
    out_path: Path | None = None,
) -> dict[str, Any]:
    """Run complete acoustic + script-preserving voiceover analysis and save audio_analysis.json."""
    episode_dir = Path(episode_dir).resolve()
    audio_path = Path(audio_path) if Path(audio_path).is_absolute() else (episode_dir / audio_path)
    script_path = Path(script_path) if Path(script_path).is_absolute() else (episode_dir / script_path)

    meta = probe_audio(audio_path)
    tmp_wav = episode_dir / "AUDIO" / "_analysis_tmp.wav"
    wav_path = ensure_pcm_wav(audio_path, tmp_wav)

    silences = detect_silences_ffmpeg(wav_path, noise_db=noise_db, min_dur=min_silence)
    rms, sr = compute_rms_envelope(wav_path, hop_sec=0.01)
    islands = extract_speech_islands(silences, meta["duration"])
    script_rows = parse_telugu_script_md(script_path)

    scenes = match_scenes_to_speech_islands(script_rows, islands, silences, rms, meta["duration"], fps=fps)

    whisperx_status: dict[str, Any] = {"available": False, "skipped": not use_whisperx}
    if use_whisperx and scenes:
        wx_segs = [
            {"start": sc["voice_start"], "end": sc["voice_end"], "text": sc["narration_text"]}
            for sc in scenes
        ]
        whisperx_status = try_whisperx_align(wav_path, wx_segs, timeout=60)
        # Merge high-confidence Telugu word timestamps from WhisperX where available, keeping authoritative text
        if whisperx_status.get("available"):
            wx_out_segs = whisperx_status["result"].get("segments", [])
            for sc, wseg in zip(scenes, wx_out_segs):
                wx_words = wseg.get("words", [])
                valid_wx = [w for w in wx_words if "start" in w and "end" in w]
                if len(valid_wx) >= max(1, len(sc["narration_text"].split()) // 2):
                    sc["whisperx_words"] = valid_wx
                else:
                    sc["whisperx_partial"] = True
                    sc["needs_review"] = True

    vad_status: dict[str, Any] = {"available": False, "skipped": not use_faster_whisper}
    if use_faster_whisper:
        vad_status = run_faster_whisper_vad(wav_path)

    if tmp_wav.exists() and tmp_wav != wav_path:
        pass
    elif tmp_wav.exists() and audio_path != tmp_wav:
        tmp_wav.unlink(missing_ok=True)

    analysis = {
        "schema_version": "1.0",
        "episode_dir": str(episode_dir),
        "audio": meta,
        "fps": fps,
        "total_frames": int(round(meta["duration"] * fps)),
        "silence_detection": {
            "noise_db": noise_db,
            "min_silence_sec": min_silence,
            "silence_count": len(silences),
            "speech_island_count": len(islands),
        },
        "whisperx": {k: v for k, v in whisperx_status.items() if k != "result"},
        "faster_whisper_vad": vad_status,
        "silences": silences,
        "speech_islands": islands,
        "scenes": scenes,
    }

    dest = out_path or (episode_dir / "AUDIO" / "audio_analysis.json")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(analysis, ensure_ascii=False, indent=2), encoding="utf-8")
    return analysis


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze Telugu voiceover audio for storyboard sync.")
    parser.add_argument("episode_dir", help="Episode root directory (e.g., PREMIUM_EXPLAINS_ELECTRICITY)")
    parser.add_argument("--audio", default="AUDIO/narration.wav", help="Path to final narration audio")
    parser.add_argument("--script", default="TELUGU_SCRIPT.md", help="Authoritative Telugu script path")
    parser.add_argument("--fps", type=int, default=30, help="Composition FPS")
    parser.add_argument("--no-whisperx", action="store_true", help="Skip WhisperX alignment pass")
    parser.add_argument("--faster-whisper", action="store_true", help="Also run faster-whisper VAD cross-check")
    parser.add_argument("--out", default=None, help="Output JSON path")
    args = parser.parse_args()

    out = Path(args.out) if args.out else None
    res = analyze_audio(
        Path(args.episode_dir),
        Path(args.audio),
        Path(args.script),
        fps=args.fps,
        use_whisperx=not args.no_whisperx,
        use_faster_whisper=args.faster_whisper,
        out_path=out,
    )
    print(
        f"Analyzed {res['audio']['duration']:.3f}s ({res['total_frames']} frames @ {res['fps']}fps): "
        f"{len(res['speech_islands'])} speech islands, {len(res['scenes'])} scenes, "
        f"whisperx={res['whisperx'].get('available')}"
    )


if __name__ == "__main__":
    main()

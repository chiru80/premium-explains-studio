"""Fast checks, no browser needed:  python -m unittest discover -s PREMIUM_EXPLAINS/STUDIO/tests"""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

STUDIO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(STUDIO))

import make_video as mv  # noqa: E402
from sync.audio_analyzer import assign_reference_windows, parse_telugu_script_md  # noqa: E402
from sync.storyboard_generator import clause_caption_cues  # noqa: E402


class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def write(self, name, text):
        path = self.tmp / name
        path.write_text(text, encoding="utf-8")
        return path

    def test_example_spec_is_valid(self):
        mv.load_spec(STUDIO / "examples" / "electricity.json")

    def test_bad_spec_lists_problems(self):
        path = self.write("bad.json", json.dumps({"scenes": [{"type": "nope"}, {"type": "flow", "narration": "x"}]}))
        with self.assertRaises(mv.SpecError) as ctx:
            mv.load_spec(path)
        self.assertIn("unknown type", str(ctx.exception))
        self.assertIn("params.nodes", str(ctx.exception))

    def test_json_script_gets_clauses(self):
        path = self.write("s.json", json.dumps({"scenes": [{"narration_text": "A. B."}]}))
        self.assertEqual(parse_telugu_script_md(path)[0]["clauses"], ["A.", "B."])

    def test_empty_script_is_an_error(self):
        with self.assertRaises(ValueError):
            parse_telugu_script_md(self.write("t.md", "# nothing here"))

    def test_scene_cuts_land_in_pauses(self):
        rows = [{"narration_text": t} for t in ("one", "two three four five", "six seven eight nine")]
        islands = [{"start": a, "end": b, "duration": b - a} for a, b in ((0, 6), (6.6, 7.6), (8.2, 9.2))]
        assign_reference_windows(rows, islands, 9.5)
        self.assertEqual([r["reference_end"] for r in rows], [6.3, 7.9, 9.5])

    def test_verified_timings_are_used_and_estimates_are_not_highlighted(self):
        estimate = [{"word": "a", "start": 0.0, "end": 0.5}]
        scene = {"clauses": [{"text": "a", "words": estimate}]}
        self.assertEqual(clause_caption_cues(scene, 0)[0]["mode"], "sentence")
        scene["mms_fa_words"] = [{"word": "a", "start": 1.0, "end": 1.4}]
        cue = clause_caption_cues(scene, 0)[0]
        self.assertEqual((cue["mode"], cue["words"][0][0]), ("word", 1.0))

    def test_build_with_voiceover(self):
        audio = self.tmp / "vo.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
                        "aevalsrc=0.4*sin(2*PI*300*t)*(lt(t\\,2)+between(t\\,2.8\\,5)):d=5.2", str(audio)], check=True)
        spec = self.write("v.json", json.dumps({"scenes": [
            {"type": "hero", "narration": "one two"}, {"type": "home", "narration": "three four"}]}))
        source, data = mv.build(spec, self.tmp / "out", audio)
        self.assertAlmostEqual(data["scenes"][1]["start"], 2.4, delta=0.1)
        self.assertEqual(data["scenes"][0]["end"], data["scenes"][1]["start"])
        self.assertTrue((source / "assets" / "audio" / "narration.wav").is_file())
        self.assertNotIn("__", (source / "index.html").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()

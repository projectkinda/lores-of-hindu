"""Hindi TTS comparison harness.

Usage:
    python run_tests.py --backend vibevoice [--quant nf4|int8|none] [--cases a_narration c_names]

Every backend reads the same test_inputs.json and writes ./out/<backend>/<case_id>.wav,
./out/<backend>/results.csv and ./out/<backend>/run.log.

Adding a backend (svara-TTS, IndicF5, ...):
    1. Subclass TTSBackend and implement load() and synthesize().
    2. Register it in BACKENDS.
    Everything else (timing, VRAM tracking, CSV, logging, error capture) is shared.
"""
from __future__ import annotations

import argparse
import csv
import gc
import json
import logging
import re
import time
import traceback
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

ROOT = Path(__file__).resolve().parent
OUT_ROOT = ROOT / "out"
TARGET_SR = 24000  # all backends save 24 kHz mono for a like-for-like comparison


# --------------------------------------------------------------------------- cases
@dataclass
class Case:
    id: str
    kind: str
    speakers: list[str]
    text: str  # "Speaker N: ..." formatted


def load_cases(path: Path) -> list[Case]:
    data = json.loads(path.read_text(encoding="utf-8"))
    cases = []
    for c in data["cases"]:
        text = c.get("text")
        if text is None:
            text = (path.parent / c["text_file"]).read_text(encoding="utf-8")
        cases.append(Case(c["id"], c["kind"], c["speakers"], normalize_script(text)))
    return cases


SPEAKER_RE = re.compile(r"^Speaker\s+(\d+):\s*(.*)$", re.IGNORECASE)


def normalize_script(text: str) -> str:
    """Join continuation lines onto the previous 'Speaker N:' line; default to Speaker 1."""
    out: list[str] = []
    for line in (l.strip() for l in text.strip().splitlines()):
        if not line:
            continue
        if SPEAKER_RE.match(line):
            out.append(line)
        elif out:
            out[-1] += " " + line
        else:
            out.append(f"Speaker 1: {line}")
    return "\n".join(out)


def strip_speaker_tags(text: str) -> list[tuple[int, str]]:
    """For single-speaker backends: [(speaker_number, utterance), ...]."""
    turns = []
    for line in text.splitlines():
        m = SPEAKER_RE.match(line)
        if m:
            turns.append((int(m.group(1)), m.group(2)))
    return turns


# --------------------------------------------------------------------------- backends
class TTSBackend:
    name = "base"

    def __init__(self, args: argparse.Namespace):
        self.args = args

    def load(self) -> None:
        raise NotImplementedError

    def synthesize(self, case: Case) -> tuple[np.ndarray, int]:
        """Return (mono float32 waveform, sample_rate)."""
        raise NotImplementedError

    def describe(self) -> dict:
        """Extra settings recorded in results.csv."""
        return {}

    def unload(self) -> None:
        pass


class VibeVoiceBackend(TTSBackend):
    name = "vibevoice"
    # Module name substrings kept in bf16 when quantizing: only the Qwen2.5-7B LLM is quantized.
    SKIP_QUANT = ["acoustic_tokenizer", "semantic_tokenizer", "acoustic_connector",
                  "semantic_connector", "prediction_head", "lm_head"]

    def __init__(self, args):
        super().__init__(args)
        self.model_path = args.model_path or str(ROOT / "models" / "vibevoice-hindi-7b")
        self.voices_dir = Path(args.voices_dir or ROOT / "VibeVoice" / "demo" / "voices")
        self.cfg_scale = 1.3
        self.ddpm_steps = 5
        self.seed = 42

    def describe(self):
        return {"quant": self.args.quant, "cfg_scale": self.cfg_scale,
                "ddpm_steps": self.ddpm_steps, "seed": self.seed, "attn": self.attn}

    def load(self):
        from transformers import BitsAndBytesConfig
        from vibevoice.modular.modeling_vibevoice_inference import (
            VibeVoiceForConditionalGenerationInference)
        from vibevoice.processor.vibevoice_processor import VibeVoiceProcessor

        self.processor = VibeVoiceProcessor.from_pretrained(self.model_path)
        qcfg = None
        if self.args.quant == "nf4":
            qcfg = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                                      bnb_4bit_compute_dtype=torch.bfloat16,
                                      bnb_4bit_use_double_quant=True,
                                      llm_int8_skip_modules=self.SKIP_QUANT)
        elif self.args.quant == "int8":
            qcfg = BitsAndBytesConfig(load_in_8bit=True, llm_int8_skip_modules=self.SKIP_QUANT)
        # flash-attn has no maintained Windows wheels; use SDPA (repo warns it is less tested).
        self.attn = "sdpa"
        self.model = VibeVoiceForConditionalGenerationInference.from_pretrained(
            self.model_path, torch_dtype=torch.bfloat16, device_map="cuda",
            attn_implementation=self.attn, quantization_config=qcfg)
        self.model.eval()
        self.model.set_ddpm_inference_steps(num_steps=self.ddpm_steps)

    def _voice(self, name: str) -> str:
        p = self.voices_dir / f"{name}.wav"
        if not p.exists():
            raise FileNotFoundError(f"voice file missing: {p}")
        return str(p)

    def synthesize(self, case):
        torch.manual_seed(self.seed)
        torch.cuda.manual_seed_all(self.seed)
        n_spk = len({int(m.group(1)) for l in case.text.splitlines() if (m := SPEAKER_RE.match(l))})
        voices = [self._voice(s) for s in case.speakers[:n_spk]]
        inputs = self.processor(text=[case.text], voice_samples=[voices], padding=True,
                                return_tensors="pt", return_attention_mask=True)
        inputs = {k: (v.to("cuda") if torch.is_tensor(v) else v) for k, v in inputs.items()}
        out = self.model.generate(**inputs, max_new_tokens=None, cfg_scale=self.cfg_scale,
                                  tokenizer=self.processor.tokenizer,
                                  generation_config={"do_sample": False}, verbose=False,
                                  is_prefill=True)
        if not out.speech_outputs or out.speech_outputs[0] is None:
            raise RuntimeError("model returned no audio")
        wav = out.speech_outputs[0].float().cpu().numpy().squeeze()
        return wav, TARGET_SR

    def unload(self):
        del self.model, self.processor


class SvaraBackend(TTSBackend):
    name = "svara"

    def load(self):
        raise NotImplementedError("svara-TTS backend not implemented yet")


class IndicF5Backend(TTSBackend):
    name = "indicf5"

    def load(self):
        raise NotImplementedError("IndicF5 backend not implemented yet")


BACKENDS: dict[str, type[TTSBackend]] = {
    b.name: b for b in (VibeVoiceBackend, SvaraBackend, IndicF5Backend)}


# --------------------------------------------------------------------------- runner
def to_mono_24k(wav: np.ndarray, sr: int) -> np.ndarray:
    wav = np.asarray(wav, dtype=np.float32)
    if wav.ndim > 1:
        wav = wav.mean(axis=0 if wav.shape[0] < wav.shape[-1] else -1)
    if sr != TARGET_SR:
        import librosa
        wav = librosa.resample(wav, orig_sr=sr, target_sr=TARGET_SR)
    return wav


def gb(b: int) -> float:
    return round(b / 1024**3, 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--backend", default="vibevoice", choices=sorted(BACKENDS))
    ap.add_argument("--inputs", default=str(ROOT / "test_inputs.json"))
    ap.add_argument("--cases", nargs="*", help="subset of case ids")
    ap.add_argument("--quant", default="nf4", choices=["nf4", "int8", "none"],
                    help="VibeVoice LLM quantization (none = bf16, needs ~20GB+)")
    ap.add_argument("--model_path")
    ap.add_argument("--voices_dir")
    ap.add_argument("--tag", default="", help="suffix for the output dir, e.g. _int8")
    args = ap.parse_args()

    backend = BACKENDS[args.backend](args)
    out_dir = OUT_ROOT / f"{backend.name}{args.tag}"
    out_dir.mkdir(parents=True, exist_ok=True)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                        handlers=[logging.FileHandler(out_dir / "run.log", encoding="utf-8"),
                                  logging.StreamHandler()])
    log = logging.getLogger("harness")

    cases = load_cases(Path(args.inputs))
    if args.cases:
        cases = [c for c in cases if c.id in args.cases]

    torch.cuda.reset_peak_memory_stats()
    t0 = time.perf_counter()
    backend.load()
    load_s = time.perf_counter() - t0
    weights_alloc = torch.cuda.memory_allocated()
    log.info("loaded %s in %.1fs | VRAM after load: %.2f GB allocated, peak %.2f GB | %s",
             backend.name, load_s, gb(weights_alloc), gb(torch.cuda.max_memory_allocated()),
             backend.describe())

    rows = []
    for case in cases:
        row = {"backend": backend.name, "case_id": case.id, "kind": case.kind,
               "chars": len(case.text), "status": "ok", "gen_time_s": "", "audio_s": "",
               "rtf": "", "peak_vram_alloc_gb": "", "peak_vram_reserved_gb": "",
               "load_time_s": round(load_s, 1), "weights_vram_gb": gb(weights_alloc),
               "wav": "", "error": "", **backend.describe()}
        gc.collect()
        torch.cuda.empty_cache()
        torch.cuda.reset_peak_memory_stats()
        try:
            torch.cuda.synchronize()
            t = time.perf_counter()
            wav, sr = backend.synthesize(case)
            torch.cuda.synchronize()
            gen = time.perf_counter() - t
            wav = to_mono_24k(wav, sr)
            path = out_dir / f"{case.id}.wav"
            sf.write(path, wav, TARGET_SR, subtype="PCM_16")
            dur = len(wav) / TARGET_SR
            row.update(gen_time_s=round(gen, 2), audio_s=round(dur, 2),
                       rtf=round(gen / dur, 2) if dur else "", wav=str(path.relative_to(ROOT)))
        except Exception as e:  # keep going; record the failure
            row.update(status="error", error=f"{type(e).__name__}: {e}")
            log.error("case %s failed:\n%s", case.id, traceback.format_exc())
        row.update(peak_vram_alloc_gb=gb(torch.cuda.max_memory_allocated()),
                   peak_vram_reserved_gb=gb(torch.cuda.max_memory_reserved()))
        log.info("%s | %s | gen %ss | audio %ss | rtf %s | peak %s GB alloc / %s GB reserved %s",
                 case.id, row["status"], row["gen_time_s"], row["audio_s"], row["rtf"],
                 row["peak_vram_alloc_gb"], row["peak_vram_reserved_gb"], row["error"])
        rows.append(row)

    with open(out_dir / "results.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    log.info("wrote %s", out_dir / "results.csv")
    backend.unload()


if __name__ == "__main__":
    main()

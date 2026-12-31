"""Synthesize voice clips with Piper and encode them as mono MP3 with lameenc.

Called by scripts/audio.mjs (npm run audio) inside the .audio-venv virtualenv:

    python synthesize.py JOBS.json

JOBS.json: {"voices": <scripts/tts/voices.json>, "cacheDir": str, "outDir": str,
            "clips": [{"voice": "US", "key": str, "text": str}]}

Voice models are downloaded from a pinned Hugging Face revision into cacheDir
(git-ignored) and verified against the sha256 values in voices.json.
"""

import hashlib
import json
import sys
import urllib.request
from pathlib import Path

import lameenc
import numpy as np
from piper import PiperVoice

BITRATE_KBPS = 32  # speech only; MP3 plays on iOS Safari without codec issues
MIN_SECONDS = 0.5
MAX_SECONDS = 40.0
MIN_PEAK = 0.05  # reject silent clips (float scale, full scale is 1.0)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def fetch(url: str, dest: Path, expected: str) -> None:
    if dest.exists() and sha256(dest) == expected:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print(f"downloading {url}", flush=True)
    urllib.request.urlretrieve(url, tmp)
    actual = sha256(tmp)
    if actual != expected:
        tmp.unlink()
        raise SystemExit(f"sha256 mismatch for {dest.name}: {actual} != {expected}")
    tmp.replace(dest)


def load_voice(spec: dict, cfg: dict, cache: Path) -> PiperVoice:
    folder = cache / spec["id"]
    onnx = folder / f"{spec['id']}.onnx"
    conf = folder / f"{spec['id']}.onnx.json"
    base = f"{cfg['baseUrl']}/{cfg['revision']}/{spec['path']}/{spec['id']}"
    fetch(f"{base}.onnx", onnx, spec["onnxSha256"])
    fetch(f"{base}.onnx.json", conf, spec["configSha256"])
    return PiperVoice.load(onnx, config_path=conf)


def synth(voice: PiperVoice, text: str) -> tuple[np.ndarray, int]:
    chunks = list(voice.synthesize(text))
    rate = chunks[0].sample_rate
    audio = np.concatenate([c.audio_float_array for c in chunks])
    return audio, rate


def encode_mp3(audio: np.ndarray, rate: int) -> bytes:
    pcm = (np.clip(audio, -1.0, 1.0) * 32767).astype(np.int16)
    enc = lameenc.Encoder()
    enc.set_bit_rate(BITRATE_KBPS)
    enc.set_in_sample_rate(rate)
    enc.set_out_sample_rate(rate)
    enc.set_channels(1)
    enc.set_quality(2)
    return bytes(enc.encode(pcm.tobytes()) + enc.flush())


def main() -> None:
    jobs = json.loads(Path(sys.argv[1]).read_text())
    cfg = jobs["voices"]
    cache = Path(jobs["cacheDir"])
    out = Path(jobs["outDir"])
    out.mkdir(parents=True, exist_ok=True)
    loaded: dict[str, PiperVoice] = {}
    for clip in jobs["clips"]:
        code = clip["voice"]
        if code not in loaded:
            loaded[code] = load_voice(cfg["voices"][code], cfg, cache)
        audio, rate = synth(loaded[code], clip["text"])
        seconds = len(audio) / rate
        peak = float(np.max(np.abs(audio))) if len(audio) else 0.0
        if not (MIN_SECONDS <= seconds <= MAX_SECONDS) or peak < MIN_PEAK:
            raise SystemExit(
                f"bad clip {clip['key']} ({code}): {seconds:.2f}s peak {peak:.3f}: {clip['text']}"
            )
        (out / f"{clip['key']}.mp3").write_bytes(encode_mp3(audio, rate))
        print(f"{clip['key']} {code} {seconds:.1f}s peak {peak:.2f}", flush=True)


if __name__ == "__main__":
    main()

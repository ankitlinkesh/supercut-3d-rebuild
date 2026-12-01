"""Generate site clips locally with Wan 2.2 TI2V-5B (diffusers) on an 8 GB GPU.

  video/.venv/Scripts/python video/wan_generate.py <shot-id> [--frames 121] [--steps 40]
      [--size 1280x704] [--seed 7] [--image first_frame.png] [--out name]

Prompts come from video/shots.json. Output: video/raw/<name>.mp4 (24 fps, silent).
Memory: weights live in system RAM and stream to the GPU block by block (group offload),
the VAE decodes in tiles, so peak VRAM stays under ~7 GB.
"""
import argparse
import json
import time
from pathlib import Path

import torch
from diffusers import AutoencoderKLWan, WanPipeline, WanImageToVideoPipeline
from diffusers.utils import export_to_video, load_image

HERE = Path(__file__).parent
MODEL = HERE / "models" / "Wan2.2-TI2V-5B-Diffusers"
NEGATIVE = (
    "text, subtitles, watermark, logo, letters, words, low quality, blurry, jpeg artifacts, "
    "distorted, deformed hands, extra fingers, cartoon, static frame, flicker, oversaturated"
)

ap = argparse.ArgumentParser()
ap.add_argument("shot")
ap.add_argument("--frames", type=int, default=121, help="4n+1, 121 = 5 s at 24 fps")
ap.add_argument("--steps", type=int, default=40)
ap.add_argument("--size", default="1280x704", help="WxH, multiples of 32")
ap.add_argument("--seed", type=int, default=7)
ap.add_argument("--guidance", type=float, default=5.0)
ap.add_argument("--image", help="optional first frame for image-to-video continuation")
ap.add_argument("--out")
a = ap.parse_args()

shots = {s["id"]: s for s in json.loads((HERE / "shots.json").read_text(encoding="utf-8"))["shots"]}
shot = shots[a.shot]
w, h = map(int, a.size.lower().split("x"))
if shot.get("ratio") == "9:16" and w > h:
    w, h = h, w
out = HERE / "raw" / f"{a.out or a.shot}.mp4"
out.parent.mkdir(exist_ok=True)

t0 = time.time()
vae = AutoencoderKLWan.from_pretrained(MODEL, subfolder="vae", torch_dtype=torch.float32)
Pipe = WanImageToVideoPipeline if a.image else WanPipeline
pipe = Pipe.from_pretrained(MODEL, vae=vae, torch_dtype=torch.bfloat16)
pipe.enable_group_offload(
    onload_device=torch.device("cuda"),
    offload_device=torch.device("cpu"),
    offload_type="block_level",
    num_blocks_per_group=1,
    use_stream=True,
)
pipe.vae.enable_tiling()
print(f"loaded in {time.time() - t0:.0f}s", flush=True)

kwargs = dict(
    prompt=shot["prompt"],
    negative_prompt=NEGATIVE,
    width=w,
    height=h,
    num_frames=a.frames,
    num_inference_steps=a.steps,
    guidance_scale=a.guidance,
    generator=torch.Generator("cpu").manual_seed(a.seed),
)
if a.image:
    kwargs["image"] = load_image(a.image).resize((w, h))

t1 = time.time()
frames = pipe(**kwargs).frames[0]
gen = time.time() - t1
export_to_video(frames, str(out), fps=24)
meta = {
    "shot": a.shot, "size": [w, h], "frames": a.frames, "steps": a.steps, "seed": a.seed,
    "seconds": round(gen), "peak_vram_gb": round(torch.cuda.max_memory_allocated() / 2**30, 2),
    "model": "Wan2.2-TI2V-5B", "prompt": shot["prompt"],
}
out.with_suffix(".json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
print(f"saved {out} in {gen / 60:.1f} min, peak VRAM {meta['peak_vram_gb']} GB", flush=True)

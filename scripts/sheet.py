"""Combine screenshots into 2x2 sheets for quick review."""
import glob, sys
from PIL import Image
tag = sys.argv[1]
files = sorted(glob.glob(f"test-shots/{tag}-*.jpg"))
for n in range(0, len(files), 4):
    ims = [Image.open(f) for f in files[n:n + 4]]
    w, h = ims[0].size
    s = 720 / w
    tw, th = int(w * s), int(h * s)
    sheet = Image.new("RGB", (tw * 2 + 6, th * 2 + 6), (255, 0, 0))
    for i, im in enumerate(ims):
        sheet.paste(im.resize((tw, th)), ((i % 2) * (tw + 6), (i // 2) * (th + 6)))
    sheet.save(f"test-shots/sheet-{tag}-{n // 4}.jpg", quality=80)
    print(f"test-shots/sheet-{tag}-{n // 4}.jpg", [f.split('-', 2)[-1] for f in files[n:n + 4]])

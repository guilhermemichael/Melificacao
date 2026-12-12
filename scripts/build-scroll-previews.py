"""Generate lightweight scrub sprite sheets without changing the original frames."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
out = ROOT / 'assets/scroll-preview'
out.mkdir(parents=True, exist_ok=True)
W, H, COLS, COUNT = 320, 180, 5, 45
for chapter in range(1, 9):
    sheet = Image.new('RGB', (W * COLS, H * ((COUNT + COLS - 1) // COLS)))
    for sample in range(COUNT):
        frame = round(sample * 179 / (COUNT - 1))
        with Image.open(ROOT / f'units/videomel{chapter:02}/quadros/{frame:03}.jpg') as img:
            sheet.paste(img.convert('RGB').resize((W, H), Image.Resampling.LANCZOS), ((sample % COLS) * W, (sample // COLS) * H))
    sheet.save(out / f'chapter-{chapter:02}.webp', quality=80, method=6)
    print(chapter, (out / f'chapter-{chapter:02}.webp').stat().st_size)

"""Make the site's small image files from the original PNGs (head F10). Run from lovable-app with a Python that has
Pillow 11.3+ (AVIF + WebP), e.g. C:/Users/DELL/.claude/tools/py-imaging/.venv/Scripts/python.exe -I deploy/make-images.py
The originals stay where they are (and stay the fallback); the outputs go to public/img/."""
import os
from PIL import Image

SRC = "public/__l5e/assets-v1"
OUT = "public/img"
os.makedirs(OUT, exist_ok=True)

hero = Image.open(f"{SRC}/fdd56734-fd5a-4915-a48c-5eb7583073a7/omnikom-neighborhood.png").convert("RGB")
for w in (960, 1280, 1672):
    img = hero if w == hero.width else hero.resize((w, round(hero.height * w / hero.width)), Image.LANCZOS)
    img.save(f"{OUT}/omnikom-neighborhood-{w}.avif", "AVIF", quality=55)
    img.save(f"{OUT}/omnikom-neighborhood-{w}.webp", "WEBP", quality=75)

for name, asset in (("light", "c9947bea-70d9-431d-83db-4b8ec8a1d39b"), ("dark", "7d2944dc-00e1-4db5-b155-4598b1f7b703")):
    logo = Image.open(f"{SRC}/{asset}/omnikom-logo-{name}.png").convert("RGBA")
    for w in (356, 534):  # 2x and 3x of the 178 px the logo is shown at
        logo.resize((w, round(logo.height * w / logo.width)), Image.LANCZOS).save(
            f"{OUT}/omnikom-logo-{name}-{w}.webp", "WEBP", lossless=True
        )

# The partner logos strip (white silhouettes): lossless WebP at 3x the height each logo is shown at (index.tsx).
LOGOS = (
    ("compass", "3da963e5-d062-4f6a-b172-80c4438ec825", "logo-compass", 22),
    ("exp-realty", "0f8f9d1c-6342-4e00-bf5c-f865ee00a93f", "logo-exp-realty", 34),
    ("ck-capital", "b42854ae-9644-4201-81a0-68d329a96f54", "logo-ck-capital", 26),
    ("valley-to-valley", "728b948d-29c7-44df-8683-a7eb9cc3248a", "logo-valley-to-valley", 34),
    ("intero", "3c8cc392-7545-4a6b-a347-7288707c6945", "logo-intero", 26),
    ("sac-platinum", "6d142cdd-d6c8-44a6-afb8-f31c69b34928", "logo-sac-platinum", 26),
    ("elev8", "91a7b5e1-7939-49a6-8184-66c57d37ae4f", "logo-elev8", 30),
)
for name, asset, stem, shown in LOGOS:
    logo = Image.open(f"{SRC}/{asset}/{stem}.png").convert("RGBA")
    h = shown * 3
    logo.resize((round(logo.width * h / logo.height), h), Image.LANCZOS).save(
        f"{OUT}/partner-{name}.webp", "WEBP", lossless=True
    )

for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(f"{OUT}/{f}"))

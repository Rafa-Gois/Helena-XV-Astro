#!/usr/bin/env bash
# Troca as fotos do site da Helena.
# Uso: ./trocar_fotos.sh foto1 foto2 foto3 foto4 foto5 [foto6 foto7 foto8]
#   foto1 = capa (de costas, vestido pink)
#   foto2 = perfil preto e branco (galeria)
#   foto3 = silhueta em fundo magenta (faixa artística; gera também foto3_wide p/ desktop)
#   foto4 = janela com plantas (galeria)
#   foto5 = escada de metal (galeria)
#   foto6..8 = extras da galeria (opcionais)
# Grava src/assets/fotos/fotoN.jpg (lado maior ~1600px). O Astro gera WebP no build.
# Requer python3 + Pillow (pip install pillow).
set -euo pipefail
if [ "$#" -lt 5 ] || [ "$#" -gt 8 ]; then echo "Uso: $0 foto1 ... foto5 [foto6 foto7 foto8]" >&2; exit 1; fi
DIR="$(cd "$(dirname "$0")" && pwd)/src/assets/fotos"
mkdir -p "$DIR"
python3 - "$DIR" "$@" <<'PY'
import sys
from PIL import Image, ImageOps, ImageFilter
out, files = sys.argv[1], sys.argv[2:]
def save(im, name):
    im.save(f"{out}/{name}.jpg", quality=86, optimize=True, progressive=True)
for i, f in enumerate(files, 1):
    im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    im.thumbnail((1600, 1600), Image.LANCZOS)
    save(im, f"foto{i}")
    print(f"foto{i}: {f} -> {im.size[0]}x{im.size[1]}")
    if i == 3:
        H = 1350
        s = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
        W = 2400
        x0 = (W - s.width) // 2
        wide = Image.new("RGB", (W, H))
        wide.paste(s.crop((0, 0, 24, H)).resize((1, H)).resize((x0 + 24, H)), (0, 0))
        wide.paste(s.crop((s.width - 24, 0, s.width, H)).resize((1, H)).resize((W - x0 - s.width + 24, H)), (x0 + s.width - 24, 0))
        wide.paste(s.crop((24, 0, s.width - 24, H)), (x0 + 24, 0))
        wide = wide.filter(ImageFilter.GaussianBlur(6))
        mask = Image.new("L", s.size, 255)
        m = mask.load()
        for x in range(60):
            for y in range(H):
                m[x, y] = m[s.width - 1 - x, y] = int(255 * x / 60)
        wide.paste(s, (x0, 0), mask)
        save(wide, "foto3_wide")
        print("foto3_wide: 2400x1350")
PY
echo "Pronto. Rode npm run dev de novo (ou npm run build) para o Astro reotimizar."
echo "Enquadramento fino: object-position em src/styles/global.css (.pos-2, .pos-4, …)."

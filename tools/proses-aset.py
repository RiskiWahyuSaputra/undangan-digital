"""Olah gambar mentah dari Gemini/ChatGPT menjadi aset web siap pakai.

Pemakaian:
    python3 -m venv tools/.venv && tools/.venv/bin/pip install pillow numpy
    tools/.venv/bin/python tools/proses-aset.py            # baca aset-mentah/, tulis public/img/art/
    tools/.venv/bin/python tools/proses-aset.py --preview  # juga buat lembar pratinjau

Gambar berlatar hijau polos (chroma key) dibuang hijaunya jadi transparan,
dipangkas, diperkecil, lalu disimpan sebagai WebP. Daftar file ada di PANDUAN-ASET.md.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / 'aset-mentah'
OUT = ROOT / 'public' / 'img' / 'art'
MANIFEST = ROOT / 'src' / 'art.json'

# nama file mentah -> (kunci di art.json, mode, ukuran)
#   mode 'full'  : lukisan penuh tanpa transparansi, ukuran = (lebar, tinggi) crop tengah
#   mode 'key'   : latar hijau dibuang, ukuran = ('w'|'h', piksel)
#   mode 'tile'  : tekstur berulang, ukuran = sisi persegi
ASSETS = {
    'kastil': ('castle', 'full', (1080, 1920)),
    'pohon-kiri': ('treeL', 'key', ('h', 1400)),
    'pohon-kanan': ('treeR', 'key', ('h', 1400)),
    'gerbang': ('arch', 'key', ('h', 1500)),
    'bunga-depan': ('flowers', 'key', ('w', 1300)),
    'buket': ('bouquet', 'key', ('w', 640)),
    'bingkai-oval': ('frame', 'key', ('h', 1000)),
    'kertas': ('paper', 'tile', 800),
}


def find_raw(name):
    for ext in ('png', 'jpg', 'jpeg', 'webp'):
        p = RAW / f'{name}.{ext}'
        if p.exists():
            return p
    return None


def chroma_key(img):
    """Latar hijau -> alpha, dengan tepi halus dan penghapusan pantulan hijau (despill)."""
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = g - np.maximum(r, b)
    alpha = np.clip(1 - (green - 25) / 70, 0, 1)
    # Despill: hijau di tepi tidak boleh melebihi kanal tertinggi lainnya
    g2 = np.minimum(g, np.maximum(r, b) + 6)
    out = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
    res = Image.fromarray(out, 'RGBA')
    bbox = res.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    return res.crop(bbox) if bbox else res


def resize(img, side, px):
    w, h = img.size
    s = px / (w if side == 'w' else h)
    if s >= 1:
        return img
    return img.resize((round(w * s), round(h * s)), Image.LANCZOS)


def main():
    if not RAW.exists():
        sys.exit(f'Folder {RAW} belum ada. Simpan gambar mentah di sana dulu.')
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    done = {}
    for name, (key, mode, size) in ASSETS.items():
        src = find_raw(name)
        if not src:
            print(f'  - {name}: tidak ada, dilewati')
            continue
        img = ImageOps.exif_transpose(Image.open(src))
        if mode == 'full':
            img = ImageOps.fit(img.convert('RGB'), size, Image.LANCZOS, centering=(0.5, 0.4))
            q = 80
        elif mode == 'tile':
            img = ImageOps.fit(img.convert('RGB'), (size, size), Image.LANCZOS)
            q = 72
        else:
            img = resize(chroma_key(img), *size)
            q = 84
        dest = OUT / f'{name}.webp'
        img.save(dest, 'WEBP', quality=q, method=6)
        manifest[key] = f'/img/art/{name}.webp'
        done[name] = img
        print(f'  ✓ {name}: {img.size[0]}x{img.size[1]}, {dest.stat().st_size // 1024} KB')

    # Pohon kanan cukup cerminan pohon kiri bila tidak dibuat terpisah
    if 'pohon-kiri' in done and 'pohon-kanan' not in done:
        dest = OUT / 'pohon-kanan.webp'
        ImageOps.mirror(done['pohon-kiri']).save(dest, 'WEBP', quality=84, method=6)
        manifest['treeR'] = '/img/art/pohon-kanan.webp'
        print('  ✓ pohon-kanan: cerminan pohon-kiri')

    MANIFEST.write_text(json.dumps(manifest, indent=2) + '\n')
    print(f'\nManifest ditulis ke {MANIFEST.relative_to(ROOT)} ({len(manifest)} aset).')

    if '--preview' in sys.argv and done:
        # Lembar pratinjau di atas kotak-kotak agar transparansi terlihat
        tiles = []
        for img in done.values():
            t = img.copy()
            t.thumbnail((360, 360))
            bg = Image.new('RGBA', (380, 380), (255, 255, 255, 255))
            for y in range(0, 380, 20):
                for x in range(0, 380, 20):
                    if (x // 20 + y // 20) % 2:
                        bg.paste((225, 225, 225, 255), (x, y, x + 20, y + 20))
            bg.alpha_composite(t.convert('RGBA'), ((380 - t.width) // 2, (380 - t.height) // 2))
            tiles.append(bg)
        sheet = Image.new('RGBA', (380 * len(tiles), 380))
        for i, t in enumerate(tiles):
            sheet.paste(t, (380 * i, 0))
        sheet.convert('RGB').save(RAW / '_pratinjau.jpg', quality=85)
        print(f'Pratinjau: {RAW / "_pratinjau.jpg"}')


if __name__ == '__main__':
    main()

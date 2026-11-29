"""Olah gambar mentah dari Gemini/ChatGPT menjadi aset web siap pakai.

Pemakaian:
    python3 -m venv tools/.venv && tools/.venv/bin/pip install pillow numpy
    tools/.venv/bin/python tools/proses-aset.py klasik            # aset-mentah/klasik -> public/img/art/klasik
    tools/.venv/bin/python tools/proses-aset.py jawa --preview    # juga buat lembar pratinjau

Gambar berlatar hijau polos (chroma key) dibuang hijaunya jadi transparan,
dipangkas, diperkecil, lalu disimpan sebagai WebP. Daftar file ada di PANDUAN-ASET.md.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent

# nama file mentah -> (kunci di art.json, mode, ukuran)
#   mode 'full'  : lukisan penuh tanpa transparansi, ukuran = (lebar, tinggi) crop tengah
#   mode 'key'   : latar hijau dibuang, ukuran = ('w'|'h', piksel)
#   mode 'tile'  : tekstur, ukuran = sisi persegi
THEMES = {
    'klasik': {
        'assets': {
            'kastil': ('back', 'full', (1080, 1920)),
            'pohon-kiri': ('sideL', 'key', ('h', 1400)),
            'pohon-kanan': ('sideR', 'key', ('h', 1400)),
            'gerbang': ('center', 'key', ('h', 1500)),
            'bunga-depan': ('front', 'key', ('w', 1300)),
            'buket': ('corner', 'key', ('w', 640)),
            'bingkai-oval': ('frame', 'key', ('h', 1000)),
            'kertas': ('paper', 'tile', 800),
        },
        # Bila sisi kanan tidak dibuat, pakai cerminan sisi kiri
        'mirror': {'pohon-kiri': 'pohon-kanan'},
    },
    'jawa': {
        'assets': {
            'latar': ('back', 'full', (1080, 1920)),
            'wayang-kiri': ('sideL', 'key', ('h', 1500)),
            'wayang-kanan': ('sideR', 'key', ('h', 1500)),
            'gunungan': ('center', 'key', ('h', 1600)),
            'ornamen-bawah': ('front', 'key', ('w', 1300)),
            'sudut': ('corner', 'key', ('w', 640)),
            'bingkai': ('frame', 'key', ('h', 1000)),
            'batik': ('paper', 'tile', 800),
        },
        'mirror': {'wayang-kiri': 'wayang-kanan'},
    },
}


def find_raw(raw, name):
    for ext in ('png', 'jpg', 'jpeg', 'webp'):
        p = raw / f'{name}.{ext}'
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
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    tema = args[0] if args else 'klasik'
    if tema not in THEMES:
        sys.exit(f'Tema "{tema}" tidak dikenal. Pilihan: {", ".join(THEMES)}')
    cfg = THEMES[tema]
    RAW = ROOT / 'aset-mentah' / tema
    OUT = ROOT / 'public' / 'img' / 'art' / tema
    MANIFEST = ROOT / 'src' / 'themes' / tema / 'art.json'
    if not RAW.exists():
        sys.exit(f'Folder {RAW} belum ada. Simpan gambar mentah di sana dulu.')
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    done = {}
    for name, (key, mode, size) in cfg['assets'].items():
        src = find_raw(RAW, name)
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
        manifest[key] = f'/img/art/{tema}/{name}.webp'
        done[name] = img
        print(f'  ✓ {name}: {img.size[0]}x{img.size[1]}, {dest.stat().st_size // 1024} KB')

    for src_name, dst_name in cfg.get('mirror', {}).items():
        if src_name in done and dst_name not in done:
            ImageOps.mirror(done[src_name]).save(OUT / f'{dst_name}.webp', 'WEBP', quality=84, method=6)
            manifest[cfg['assets'][dst_name][0]] = f'/img/art/{tema}/{dst_name}.webp'
            print(f'  ✓ {dst_name}: cerminan {src_name}')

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

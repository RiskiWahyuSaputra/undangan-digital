# Panduan aset tema klasik (biru-emas) dengan Gemini

Ilustrasi di undangan terdiri dari beberapa lapisan terpisah supaya tiap bagian bisa bergerak sendiri: kastil di belakang, pohon masuk dari samping, bunga naik dari bawah, gerbang membuka. Setiap lapisan dibuat sebagai satu gambar.

## Alur kerja

1. Buka [Gemini](https://gemini.google.com) (atau ChatGPT) lalu generate **kastil** dulu dengan prompt di bawah.
2. Kalau sudah cocok, untuk gambar-gambar berikutnya **lampirkan gambar kastil tadi** dan tambahkan kalimat:
   `Match the exact painting style, colors and line work of the attached image.`
   Dengan begitu semua lapisan terlihat dari satu set yang sama.
3. Simpan setiap hasil ke folder `aset-mentah/klasik/` dengan nama file persis seperti di tabel (boleh .png/.jpg/.webp).
4. Jalankan:

   ```bash
   tools/.venv/bin/python tools/proses-aset.py klasik --preview
   ```

   Skrip membuang latar hijau, memangkas, mengecilkan, menyimpan WebP ke `public/img/art/klasik/`, dan mencatatnya di `src/themes/klasik/art.json`. Website langsung memakai gambar baru. Lapisan yang belum ada tetap memakai SVG lama.
5. Cek `aset-mentah/klasik/_pratinjau.jpg`. Kalau masih ada sisa hijau atau tepi terpotong, generate ulang gambar itu saja.

> Kalau venv belum ada: `python3 -m venv tools/.venv && tools/.venv/bin/pip install pillow numpy`

## Kenapa latar hijau?

Gemini tidak bisa membuat PNG transparan. Latar hijau polos (seperti green screen) mudah dibuang. Palet undangan ini hanya biru, krem, dan emas, jadi tidak ada bagian lukisan yang ikut terhapus. Karena itu setiap prompt menyertakan **"no green in the artwork"**.

## Gaya dasar (sudah termasuk di setiap prompt)

> Elegant hand-painted watercolor illustration in toile de Jouy engraving style, dusty powder blue and navy ink linework, soft ivory cream and antique gold accents, fine etched details, airy and luxurious wedding invitation artwork, high detail, no text, no letters, no watermark, no people

---

## 1. `kastil` — latar pemandangan penuh

**Rasio 9:16 (potret).** Ini satu-satunya gambar tanpa latar hijau.

```
Vertical 9:16 illustration. A dreamy fairytale castle with many slender spires sits in the upper-middle of the frame on a misty hill, surrounded by layered toile-style forest and soft clouds. Distant hills fade into pale blue haze. The lower third is soft pale mist with no objects (flowers will be placed there later). Leave the center area calm and light so text can be placed over it. Elegant hand-painted watercolor illustration in toile de Jouy engraving style, dusty powder blue and navy ink linework, soft ivory cream and antique gold accents, fine etched details, airy and luxurious wedding invitation artwork, high detail, no text, no letters, no watermark, no people.
```

## 2. `pohon-kiri` — pohon sisi kiri

**Rasio 9:16.** Skrip otomatis membuat versi kanan dengan mencerminkannya. Kalau mau sisi kanan berbeda, buat `pohon-kanan` dengan prompt yang sama, tapi ganti "left" menjadi "right".

```
Vertical 9:16 image. A tall decorative tree cluster for the LEFT edge of a composition: a lush toile-style blue engraved tree with layered foliage, with an elegant golden palm tree in front of it, trunks rooted at the bottom edge, foliage leaning slightly toward the right. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no ground, no gradient in the background, no green in the artwork. Elegant hand-painted watercolor illustration in toile de Jouy engraving style, dusty powder blue and navy ink linework, soft ivory cream and antique gold accents, fine etched details, high detail, no text, no watermark.
```

## 3. `gerbang` — gerbang emas yang membuka di intro

**Rasio 9:16.**

```
Vertical 9:16 image. An ornate baroque golden arch gateway frame with carved columns on both sides, rococo scrollwork and small gilded leaves, rounded top with a decorative crest. The inside of the arch is completely EMPTY and shows only the background color. Front view, symmetrical. Isolated on a perfectly flat solid pure green background (#00FF00) both outside and inside the arch, no shadow, no green in the artwork. Hand-painted watercolor with antique gold and soft cream highlights, fine navy ink details, luxurious wedding invitation artwork, high detail, no text, no watermark.
```

## 4. `bunga-depan` — rangkaian bunga di bagian bawah

**Rasio 16:9 (lanskap) atau 21:9 bila tersedia.**

```
Wide horizontal floral border for the bottom edge of a design: a dense lush row of large peonies and garden roses in powder blue, navy and ivory cream, with antique gold and pale blue leaves and small buds, flat along the bottom edge and with an organic uneven top edge. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no green leaves or stems, no green in the artwork. Elegant hand-painted watercolor illustration in toile de Jouy engraving style, fine etched navy line details, luxurious wedding invitation artwork, high detail, no text, no watermark.
```

## 5. `buket` — buket kecil untuk hiasan sudut

**Rasio 1:1.**

```
A small elegant corner bouquet: three peonies (one powder blue, two ivory cream) with antique gold leaves and a few pale blue sprigs, arranged horizontally. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no green in the artwork. Elegant hand-painted watercolor illustration with fine navy ink line details, luxurious wedding invitation artwork, high detail, no text, no watermark.
```

## 6. `bingkai-oval` — bingkai foto mempelai

**Rasio 3:4.**

```
Vertical 3:4 image. An ornate antique gold oval picture frame, vertical orientation, with a cluster of powder blue and ivory peonies and gold leaves on its lower-left side. The inside of the oval is completely EMPTY and shows only the background color. Isolated on a perfectly flat solid pure green background (#00FF00) both outside and inside the frame, no shadow, no green in the artwork. Hand-painted watercolor, fine etched details, luxurious wedding invitation artwork, high detail, no text, no watermark.
```

## 7. `kertas` — tekstur latar

**Rasio 1:1.**

```
Seamless tileable texture of soft handmade watercolor paper, very light ivory with extremely faint powder blue watercolor washes and subtle paper grain. Flat, evenly lit, no objects, no vignette, no text.
```

---

## Tips

- Kalau Gemini menambahkan tulisan atau tanda tangan di gambar, generate ulang dengan tambahan `absolutely no text or signature anywhere`.
- Kalau latarnya tidak hijau polos (ada gradasi atau bayangan), minta: `Make the background one single flat color #00FF00, edge to edge`.
- Untuk resolusi tertinggi, unduh gambar dengan tombol unduh (bukan screenshot).
- Bingkai foto: kalau foto tidak pas di dalam lubang oval, atur `--frame-inset` di `src/themes/klasik/theme.css` (urutan atas, kanan, bawah, kiri).

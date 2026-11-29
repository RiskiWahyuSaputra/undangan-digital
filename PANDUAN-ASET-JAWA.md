# Panduan aset tema Jawa (hitam-emas, wayang) dengan Gemini

Lapisan tema Jawa:

| Lapisan | File | Peran di undangan |
|---|---|---|
| Latar | `latar` | pendopo malam, latar penuh |
| Tengah | `gunungan` | kayon yang "dikebyokkan" di intro lalu diangkat saat undangan dibuka |
| Samping kiri | `wayang-kiri` | Kamajaya, menghadap ke kanan |
| Samping kanan | `wayang-kanan` | Kamaratih, menghadap ke kiri |
| Depan | `ornamen-bawah` | untaian melati, janur, dan ukiran emas di bagian bawah |
| Sudut | `sudut` | hiasan sudut kartu |
| Bingkai | `bingkai` | bingkai foto mempelai |
| Tekstur | `batik` | motif batik gelap untuk latar bagian |

Kamajaya dan Kamaratih adalah dewa-dewi asmara dalam pewayangan Jawa. Keduanya lazim jadi lambang pengantin, misalnya dalam doa "kados Kamajaya kaliyan Kamaratih".

## Alur kerja

1. Generate **gunungan** dulu di [Gemini](https://gemini.google.com). Kalau sudah cocok, lampirkan gambar itu di setiap prompt berikutnya dan tambahkan:
   `Match the exact art style, gold leaf (prada) finish, colors and carving detail of the attached image.`
2. Simpan hasilnya ke `aset-mentah/jawa/` dengan nama file seperti di tabel (.png/.jpg/.webp).
3. Jalankan:

   ```bash
   tools/.venv/bin/python tools/proses-aset.py jawa --preview
   ```

4. Cek `aset-mentah/jawa/_pratinjau.jpg`, lalu buka website dengan `?tema=jawa`.

Semua gambar selain `latar` dan `batik` memakai latar **hijau polos #00FF00** yang nanti dibuang skrip. Karena itu setiap prompt menyertakan **"no green in the artwork"**. Wayang kulit kadang memakai warna hijau, jadi kalimat itu wajib ada.

## Gaya dasar (sudah termasuk di setiap prompt)

> Traditional Javanese wayang kulit art, intricate tatahan perforated leather carving, burnished gold leaf (prada) with deep black, oxblood maroon and soft ivory accents, regal and ceremonial, luxurious Javanese wedding invitation artwork, high detail, no text, no letters, no watermark

---

## 1. `gunungan` — kayon

**Rasio 9:16.**

```
Vertical 9:16 image. A single traditional Javanese wayang kulit gunungan (kayon), front view, perfectly symmetrical, tall pointed leaf / mountain shape. Inside: the tree of life with spiraling branches, pairs of birds, a guardian gate (gapura) with closed doors at the bottom flanked by two small raksasa guardians. Intricate tatahan perforated carving, burnished gold leaf (prada) outlines over deep oxblood maroon and black, ivory highlights. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no stick, no green in the artwork. Traditional Javanese wayang kulit art, regal and ceremonial, luxurious Javanese wedding invitation artwork, high detail, no text, no watermark.
```

## 2. `wayang-kiri` — Kamajaya

**Rasio 9:16.**

```
Vertical 9:16 image. A single traditional Javanese wayang kulit puppet of Batara Kamajaya, the god of love, full body standing in classic profile, FACING RIGHT, refined alus character with slender body, elegant downward gaze, ornate crown (makutha), gold jewelry, patterned batik kain, both long arms held by thin horn sticks (cempurit) and the main central stick reaching to the bottom edge. Intricate tatahan perforated leather carving, burnished gold leaf (prada) skin and ornaments, deep black, oxblood maroon and ivory details. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no screen, no green in the artwork. Traditional Javanese wayang kulit art, luxurious wedding invitation artwork, high detail, no text, no watermark.
```

## 3. `wayang-kanan` — Kamaratih

**Rasio 9:16.** Kalau sulit membuatnya menghadap ke kiri, buat saja menghadap ke kanan. Nanti saya cerminkan lewat CSS.

```
Vertical 9:16 image. A single traditional Javanese wayang kulit puppet of Dewi Kamaratih, the goddess of love, full body standing in classic profile, FACING LEFT, graceful refined princess character with slender body, hair bun (gelung) with gold hairpins, gold jewelry, long flowing patterned batik kain, both long arms held by thin horn sticks (cempurit) and the main central stick reaching to the bottom edge. Intricate tatahan perforated leather carving, burnished gold leaf (prada) skin and ornaments, deep black, oxblood maroon and ivory details. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no screen, no green in the artwork. Traditional Javanese wayang kulit art, luxurious wedding invitation artwork, high detail, no text, no watermark.
```

## 4. `latar` — pendopo malam

**Rasio 9:16.** Tanpa latar hijau.

```
Vertical 9:16 illustration. Interior of a grand traditional Javanese joglo pendopo at night, seen from the front: dark carved teak pillars (saka guru) and an ornately carved gebyok wall with gold leaf details in the far background, a warm glowing brass blencong oil lamp hanging at the top center casting soft golden light, faint batik parang pattern on dark drapery. Very dark, mostly deep black and warm brown with gold highlights, lots of empty dark calm space in the middle and lower half for text. Painterly, cinematic, luxurious Javanese wedding invitation background, high detail, no people, no puppets, no text, no letters, no watermark.
```

## 5. `ornamen-bawah` — hiasan bawah

**Rasio 16:9 atau 21:9.**

```
Wide horizontal decorative border for the bottom edge of a design: a rich row of Javanese wedding ornaments — gold carved ukiran Jepara floral scrollwork, hanging strands of white jasmine (melati) garlands, small ivory and maroon flowers, a band of gold tumpal triangle batik motif along the very bottom, flat bottom edge and an organic uneven top edge. Burnished gold leaf, deep maroon, ivory and black. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no green leaves, no green in the artwork. Luxurious Javanese wedding invitation artwork, high detail, no text, no watermark.
```

## 6. `sudut` — hiasan sudut

**Rasio 1:1.**

```
A small elegant corner ornament: gold carved Javanese ukiran floral scrollwork curving from the bottom-left into an L-shape, with a small cluster of white jasmine (melati) flowers and a maroon bud. Burnished gold leaf with ivory accents. Isolated on a perfectly flat solid pure green background (#00FF00), no shadow, no green in the artwork. Luxurious Javanese wedding invitation artwork, high detail, no text, no watermark.
```

## 7. `bingkai` — bingkai foto mempelai

**Rasio 3:4.**

```
Vertical 3:4 image. An ornate vertical oval picture frame in traditional Javanese carved teak (ukiran Jepara) finished with burnished gold leaf (prada), floral and leaf scroll carving, with a small cascade of white jasmine (melati) garland hanging from the lower-left side. The inside of the oval is completely EMPTY and shows only the background color. Isolated on a perfectly flat solid pure green background (#00FF00) both outside and inside the frame, no shadow, no green in the artwork. Luxurious Javanese wedding invitation artwork, high detail, no text, no watermark.
```

## 8. `batik` — tekstur latar

**Rasio 1:1.**

```
Seamless tileable texture: traditional Javanese batik kawung pattern in very dark charcoal black with subtle dark brown (sogan) and faint muted gold lines, low contrast, elegant and subdued so text can be read on top of it. Flat, evenly lit, no vignette, no objects, no text.
```

---

## Tips

- Gemini sering membuat wayang terlalu "modern" atau mirip kartun. Tambahkan `authentic classical Surakarta / Yogyakarta wayang kulit proportions` bila hasilnya kurang klasik.
- Kalau ada tulisan atau tanda tangan, generate ulang dengan `absolutely no text or signature anywhere`.
- Kalau latar tidak hijau polos: `Make the background one single flat color #00FF00, edge to edge`.
- Unduh dengan tombol unduh agar resolusinya penuh.

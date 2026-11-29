# Undangan Digital

Website undangan pernikahan digital satu halaman dengan pilihan tema. Dibuat dengan Vite, JavaScript biasa, dan GSAP.

## Tema

| Tema | Gaya | Panduan aset |
|---|---|---|
| `klasik` | kastil, cat air biru-emas | [PANDUAN-ASET-KLASIK.md](PANDUAN-ASET-KLASIK.md) |
| `jawa` | adat Jawa hitam-emas: gunungan, wayang Kamajaya-Kamaratih, blencong, kawung, gamelan | [PANDUAN-ASET-JAWA.md](PANDUAN-ASET-JAWA.md) |

Pilih tema lewat `theme` di `src/data.js`, atau untuk pratinjau tambahkan `?tema=nama` di link. Tiap tema berisi `src/themes/<tema>/` (CSS dan daftar aset) dan `public/img/art/<tema>/` (gambar).

## Fitur

- Sampul "Buka Undangan" dengan intro animasi ilustrasi berlapis (gerbang, kastil, pohon, bunga, burung)
- Nama tamu otomatis dari link (`?to=Nama+Tamu`)
- Musik latar dengan tombol piringan (mulai saat undangan dibuka)
- Hero dan tombol **Save the Date** ke Google Calendar
- Ayat, profil mempelai, hitung mundur
- Rangkaian acara dengan tombol lokasi Google Maps
- Love story (timeline) dan galeri foto dengan lightbox (bisa digeser di HP)
- Wedding gift: kartu rekening/e-wallet dengan tombol salin, alamat kirim kado
- RSVP dan ucapan tamu tersimpan di Google Sheets
- Animasi muncul saat scroll, menghormati pengaturan *reduce motion*

## Dashboard

Buka `/admin/` untuk mengelola undangan klien:

- **Template:** pilih gaya (klasik, jawa) lalu buat undangan baru.
- **Editor:** isi mempelai, waktu, acara, foto, galeri, love story, rekening, dan musik, dengan pratinjau langsung. Tiap undangan punya link sendiri, mis. `/raka-nadia`.
- **Link tamu:** tempel daftar nama, lalu dapatkan link pribadi (`?to=Nama`) dan pesan WhatsApp siap kirim.
- **Ucapan & RSVP:** rekap hadir/tidak hadir, hapus ucapan, dan unduh CSV.

Tanpa pengaturan, dashboard berjalan dalam mode demo (data di browser). Untuk dipakai sungguhan, hubungkan Supabase lewat [SETUP-SUPABASE.md](SETUP-SUPABASE.md).

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
npm run test:db  # uji skema dan aturan keamanan database
```

## Mengganti isi undangan

| Yang diganti | Lokasi |
|---|---|
| Tema, nama, orang tua, tanggal, acara, rekening, cerita, teks | `src/data.js` |
| Judul bagian (mis. "Love Story") | `labels` di `src/data.js` |
| Foto mempelai, prewedding, galeri | `public/img/foto/` (lalu sesuaikan path di `data.js`) |
| Musik | `music` di `data.js`; kosong = musik bawaan tema di `public/audio/` (yang ada sekarang hanya melodi contoh) |
| Ilustrasi pemandangan | buat dengan Gemini, ikuti panduan aset tema (SVG di `public/img/layers/` hanya cadangan) |
| Warna dan font | variabel di `src/styles/base.css` |

Urutan bagian halaman diatur di array `sections` pada `src/main.js`.

## RSVP dan ucapan

Undangan dari dashboard menyimpan ucapan di Supabase. Untuk undangan tunggal dari `src/data.js` (tanpa dashboard), ucapan bisa disambungkan ke Google Sheets lewat [apps-script/README.md](apps-script/README.md) dengan mengisi `VITE_RSVP_ENDPOINT`.

## Link untuk tamu

```
https://domain-anda.com/?to=Bapak+Budi+%26+Keluarga
```

## Deploy

Hubungkan repo ini ke [Vercel](https://vercel.com) atau [Netlify](https://netlify.com). Build command `npm run build`, output `dist`. Isi variabel dari `.env.example` di Environment Variables.

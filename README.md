# Undangan Digital

Website undangan pernikahan digital satu halaman, tema klasik biru-emas. Dibuat dengan Vite, JavaScript biasa, dan GSAP.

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

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
```

## Mengganti isi undangan

| Yang diganti | Lokasi |
|---|---|
| Nama, orang tua, tanggal, acara, rekening, cerita, teks | `src/data.js` |
| Foto mempelai, prewedding, galeri | `public/img/foto/` (lalu sesuaikan path di `data.js`) |
| Musik | `public/audio/musik.mp3` (yang ada sekarang hanya melodi contoh) |
| Ilustrasi pemandangan | buat dengan Gemini, ikuti [PANDUAN-ASET.md](PANDUAN-ASET.md) (SVG di `public/img/layers/` hanya cadangan) |
| Warna dan font | variabel di `src/styles/base.css` |

Urutan bagian halaman diatur di array `sections` pada `src/main.js`.

## RSVP dan ucapan

Tanpa pengaturan apa pun, ucapan hanya tersimpan di browser masing-masing (mode demo). Agar semua tamu melihat ucapan yang sama, sambungkan ke Google Sheets dengan mengikuti [apps-script/README.md](apps-script/README.md), lalu isi `VITE_RSVP_ENDPOINT` di file `.env`.

## Link untuk tamu

```
https://domain-anda.com/?to=Bapak+Budi+%26+Keluarga
```

## Deploy

Hubungkan repo ini ke [Vercel](https://vercel.com) atau [Netlify](https://netlify.com). Build command `npm run build`, output `dist`. Jangan lupa isi `VITE_RSVP_ENDPOINT` di Environment Variables.

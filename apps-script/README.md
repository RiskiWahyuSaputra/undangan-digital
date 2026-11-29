# Backend RSVP dengan Google Sheets

1. Buat Google Sheet baru, lalu buka **Ekstensi → Apps Script**.
2. Hapus isi `Code.gs`, tempel isi file [`Code.gs`](./Code.gs) dari folder ini, lalu simpan.
3. Klik **Terapkan → Deployment baru → Jenis: Aplikasi web**.
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
4. Izinkan akses, lalu salin **URL aplikasi web** (berakhiran `/exec`).
5. Di root proyek buat file `.env`:

   ```
   VITE_RSVP_ENDPOINT=https://script.google.com/macros/s/XXXX/exec
   ```

   Saat deploy di Vercel/Netlify, isi variabel yang sama di pengaturan Environment Variables.

Ucapan masuk ke sheet **Ucapan**. Hapus baris di sheet untuk menghapus ucapan dari undangan.

Setiap kali `Code.gs` diubah, buat deployment versi baru (**Kelola deployment → Edit → Versi baru**) agar perubahan aktif.

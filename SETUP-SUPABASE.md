# Menghubungkan dashboard ke Supabase

Tanpa Supabase, dashboard berjalan dalam **mode demo**: undangan dan foto hanya tersimpan di browser Anda dan tamu tidak bisa membukanya. Langkah di bawah membuatnya online. Semua bisa memakai paket gratis Supabase.

## 1. Buat project

1. Daftar di [supabase.com](https://supabase.com), lalu **New project**. Pilih region **Southeast Asia (Singapore)** agar cepat dari Indonesia.
2. Setelah project siap, buka **Project Settings → API**. Salin **Project URL** dan **anon public key**.

## 2. Buat tabel dan aturan keamanan

1. Buka **SQL Editor → New query**.
2. Tempel seluruh isi [`supabase/schema.sql`](supabase/schema.sql), lalu klik **Run**.

Isinya tabel `invitations` (undangan), `wishes` (ucapan dan RSVP), `admins`, dan bucket penyimpanan `undangan` untuk foto dan musik. Aturan RLS-nya:

- Tamu hanya bisa membaca undangan yang **sudah terbit** dan mengirim ucapan ke undangan itu.
- Hanya akun yang terdaftar sebagai admin yang bisa membuat, mengubah, atau menghapus undangan dan mengunggah file.

Aturan ini diuji otomatis dengan `npm run test:db`.

## 3. Buat akun admin

1. Buka **Authentication → Users → Add user → Create new user**. Isi email dan kata sandi Anda, lalu centang **Auto Confirm User**.
2. Kembali ke **SQL Editor** dan jalankan (ganti emailnya):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-anda@contoh.com';
   ```

3. Matikan pendaftaran umum: **Authentication → Sign In / Providers → Allow new users to sign up** dimatikan. Tanpa ini pun orang lain tetap tidak bisa mengelola undangan (mereka bukan admin), tapi lebih rapi bila dimatikan.

## 4. Isi variabel lingkungan

Buat file `.env` di root proyek:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Anon key memang dirancang untuk dipakai di browser. Keamanannya dijaga oleh aturan RLS di langkah 2. **Jangan** pernah memakai `service_role` key di sini.

Jalankan ulang `npm run dev`, lalu buka `http://localhost:5173/admin/` dan login.

## 5. Deploy

Di Vercel atau Netlify, isi kedua variabel yang sama di **Environment Variables**, lalu deploy ulang. File `vercel.json` dan `public/_redirects` sudah mengatur agar link seperti `/raka-nadia` dan `/admin/` terbuka dengan benar.

## Alamat penting

| Halaman | Alamat |
|---|---|
| Dashboard | `https://domain-anda.com/admin/` |
| Undangan klien | `https://domain-anda.com/<link-undangan>` |
| Undangan untuk tamu tertentu | `https://domain-anda.com/<link-undangan>?to=Nama+Tamu` |
| Demo template | `https://domain-anda.com/?tema=jawa` |

// Uji supabase/schema.sql (tabel, constraint, RLS) di Postgres lokal (PGlite), tanpa Docker.
// Jalankan: node tools/test-schema.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

const db = new PGlite();

// Tiruan minimal skema bawaan Supabase: auth.users, auth.uid(), role, dan storage.
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema public, auth, storage to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`);
await db.exec(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'));
// Hanya storage yang diberi izin di sini (di Supabase sudah bawaan). Izin tabel public
// harus datang dari schema.sql sendiri, seperti di project Supabase baru.
await db.exec(`
  grant select, insert, update, delete on storage.objects to anon, authenticated;
  insert into auth.users values
    ('00000000-0000-0000-0000-00000000000a', 'admin@contoh.id'),
    ('00000000-0000-0000-0000-00000000000b', 'orang@lain.id');
  insert into public.admins values ('00000000-0000-0000-0000-00000000000a');
  insert into public.invitations (id, slug, theme, published, data) values
    ('10000000-0000-0000-0000-000000000001', 'raka-nadia', 'klasik', true, '{"couple":{"short":"Raka & Nadia"}}'),
    ('10000000-0000-0000-0000-000000000002', 'draf-rahasia', 'jawa', false, '{}');
`);

const ADMIN = '00000000-0000-0000-0000-00000000000a';
const OTHER = '00000000-0000-0000-0000-00000000000b';
const PUB = '10000000-0000-0000-0000-000000000001';
const DRAFT = '10000000-0000-0000-0000-000000000002';

async function as(role, sub, sql, params = []) {
  await db.exec('reset role');
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [sub || '']);
  await db.exec(`set role ${role}`);
  try {
    return { rows: (await db.query(sql, params)).rows };
  } catch (e) {
    return { error: e.message };
  } finally {
    await db.exec('reset role');
  }
}

let failed = 0;
function expect(name, ok, detail = '') {
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `  -> ${detail}`}`);
  if (!ok) failed++;
}

let r;
r = await as('anon', '', 'select slug from invitations order by slug');
expect('tamu hanya melihat undangan terbit', r.rows?.length === 1 && r.rows[0].slug === 'raka-nadia', JSON.stringify(r));

r = await as('anon', '', `insert into wishes (invitation_id, name, attend, message) values ($1, 'Budi', 'hadir', 'Selamat')`, [PUB]);
expect('tamu bisa kirim ucapan ke undangan terbit', !r.error, r.error);

r = await as('anon', '', `insert into wishes (invitation_id, name, attend, message) values ($1, 'Budi', 'hadir', 'Halo')`, [DRAFT]);
expect('tamu tidak bisa kirim ucapan ke draf', !!r.error, JSON.stringify(r));

r = await as('anon', '', `insert into wishes (invitation_id, name, attend, message) values ($1, 'Budi', 'datang', 'x')`, [PUB]);
expect('kehadiran di luar pilihan ditolak', !!r.error, JSON.stringify(r));

r = await as('anon', '', `insert into wishes (invitation_id, name, attend, message) values ($1, '   ', 'hadir', 'x')`, [PUB]);
expect('nama kosong ditolak', !!r.error, JSON.stringify(r));

r = await as('anon', '', `insert into wishes (invitation_id, name, attend, message) values ($1, 'B', 'hadir', repeat('a', 501))`, [PUB]);
expect('ucapan lebih dari 500 karakter ditolak', !!r.error, JSON.stringify(r));

r = await as('anon', '', 'select count(*)::int n from wishes');
expect('tamu bisa membaca ucapan undangan terbit', r.rows?.[0].n === 1, JSON.stringify(r));

r = await as('anon', '', `update invitations set published = true where id = $1 returning id`, [DRAFT]);
expect('tamu tidak bisa mengubah undangan', !!r.error || r.rows.length === 0, JSON.stringify(r));

r = await as('anon', '', `delete from wishes returning id`);
expect('tamu tidak bisa menghapus ucapan', !!r.error || r.rows.length === 0, JSON.stringify(r));

r = await as('authenticated', OTHER, `insert into invitations (slug) values ('punya-orang')`);
expect('user login bukan admin tidak bisa membuat undangan', !!r.error, JSON.stringify(r));

r = await as('authenticated', OTHER, 'select slug from invitations');
expect('user bukan admin tidak melihat draf', r.rows?.length === 1, JSON.stringify(r));

r = await as('authenticated', ADMIN, 'select slug from invitations');
expect('admin melihat semua undangan termasuk draf', r.rows?.length === 2, JSON.stringify(r));

r = await as('authenticated', ADMIN, `insert into invitations (slug, theme) values ('budi-ani', 'jawa') returning id`);
expect('admin bisa membuat undangan', !r.error, r.error);

r = await as('authenticated', ADMIN, `insert into invitations (slug) values ('raka-nadia')`);
expect('slug ganda ditolak', /duplicate|unique/i.test(r.error || ''), JSON.stringify(r));

for (const bad of ['Raka Nadia', 'admin', 'ab', 'raka--nadia', '-raka']) {
  r = await as('authenticated', ADMIN, `insert into invitations (slug) values ($1)`, [bad]);
  expect(`slug tidak valid ditolak: "${bad}"`, !!r.error, JSON.stringify(r));
}

r = await as('authenticated', ADMIN, `insert into invitations (slug, theme) values ('tema-aneh', 'barat')`);
expect('tema tak dikenal ditolak', !!r.error, JSON.stringify(r));

r = await as('authenticated', ADMIN, `update invitations set data = '{"x":1}' where id = $1 returning updated_at > created_at as touched`, [PUB]);
expect('admin bisa mengubah undangan dan updated_at ikut berubah', r.rows?.[0]?.touched === true, JSON.stringify(r));

r = await as('authenticated', ADMIN, 'delete from wishes returning id');
expect('admin bisa menghapus ucapan', r.rows?.length === 1, JSON.stringify(r));

r = await as('authenticated', OTHER, `insert into storage.objects (bucket_id, name) values ('undangan', 'foto/x.webp')`);
expect('user bukan admin tidak bisa unggah file', !!r.error, JSON.stringify(r));

r = await as('authenticated', ADMIN, `insert into storage.objects (bucket_id, name) values ('undangan', 'foto/x.webp')`);
expect('admin bisa unggah file', !r.error, r.error);

r = await as('anon', '', `insert into storage.objects (bucket_id, name) values ('undangan', 'foto/y.webp')`);
expect('tamu tidak bisa unggah file', !!r.error, JSON.stringify(r));

r = await as('authenticated', ADMIN, `delete from invitations where id = $1 returning id`, [PUB]);
expect('admin bisa menghapus undangan', r.rows?.length === 1, JSON.stringify(r));

r = await as('anon', '', 'select * from admins');
expect('tamu tidak bisa membaca daftar admin', !!r.error, JSON.stringify(r));

r = await as('authenticated', OTHER, 'select * from admins');
expect('user bukan admin tidak bisa membaca daftar admin', !!r.error, JSON.stringify(r));

// Skema harus aman dijalankan ulang
try {
  await db.exec(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'));
  expect('schema.sql aman dijalankan ulang', true);
} catch (e) {
  expect('schema.sql aman dijalankan ulang', false, e.message);
}

console.log(failed ? `\n${failed} uji gagal` : '\nSemua uji lolos');
process.exit(failed ? 1 : 0);

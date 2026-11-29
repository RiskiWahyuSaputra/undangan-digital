-- Skema undangan digital untuk Supabase.
-- Jalankan sekali di Supabase: SQL Editor -> New query -> tempel file ini -> Run.
-- Aman dijalankan ulang (idempotent).

-- ---------- Admin ----------
-- Hanya user yang tercatat di tabel ini yang bisa mengelola undangan.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
-- Tanpa policy: tabel ini hanya bisa diubah lewat SQL Editor / service role.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Undangan ----------
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
           and char_length(slug) between 3 and 60
           and slug not in ('admin', 'assets', 'img', 'audio')),
  theme text not null default 'klasik' check (theme in ('klasik', 'jawa')),
  published boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists invitations_touch on public.invitations;
create trigger invitations_touch before update on public.invitations
  for each row execute function public.touch_updated_at();

alter table public.invitations enable row level security;

drop policy if exists "baca undangan terbit" on public.invitations;
create policy "baca undangan terbit" on public.invitations
  for select to anon, authenticated
  using (published or public.is_admin());

drop policy if exists "admin kelola undangan" on public.invitations;
create policy "admin kelola undangan" on public.invitations
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- Ucapan & RSVP ----------
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  attend text not null check (attend in ('hadir', 'tidak', 'ragu')),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists wishes_invitation_created on public.wishes (invitation_id, created_at desc);

alter table public.wishes enable row level security;

drop policy if exists "baca ucapan undangan terbit" on public.wishes;
create policy "baca ucapan undangan terbit" on public.wishes
  for select to anon, authenticated
  using (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and (i.published or public.is_admin())
  ));

drop policy if exists "tamu kirim ucapan" on public.wishes;
create policy "tamu kirim ucapan" on public.wishes
  for insert to anon, authenticated
  with check (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and (i.published or public.is_admin())
  ));

drop policy if exists "admin hapus ucapan" on public.wishes;
create policy "admin hapus ucapan" on public.wishes
  for delete to authenticated
  using (public.is_admin());

-- ---------- Izin akses (GRANT) ----------
-- Project Supabase baru tidak otomatis membuka tabel ke API, jadi izinnya ditulis
-- eksplisit. RLS di atas tetap menyaring baris mana yang boleh dibaca/diubah.
grant usage on schema public to anon, authenticated;
grant select on public.invitations to anon, authenticated;
grant insert, update, delete on public.invitations to authenticated;
grant select, insert on public.wishes to anon, authenticated;
grant delete on public.wishes to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
-- Tabel admins sengaja tanpa izin: hanya dibaca lewat is_admin().
revoke all on public.admins from anon, authenticated;

-- ---------- Penyimpanan foto & musik ----------
insert into storage.buckets (id, name, public)
values ('undangan', 'undangan', true)
on conflict (id) do update set public = true;

drop policy if exists "admin unggah file" on storage.objects;
create policy "admin unggah file" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'undangan' and public.is_admin());

drop policy if exists "admin ubah file" on storage.objects;
create policy "admin ubah file" on storage.objects
  for update to authenticated
  using (bucket_id = 'undangan' and public.is_admin());

drop policy if exists "admin hapus file" on storage.objects;
create policy "admin hapus file" on storage.objects
  for delete to authenticated
  using (bucket_id = 'undangan' and public.is_admin());

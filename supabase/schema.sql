-- Jalankan seluruh file ini di Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  type text not null check (type in ('Pemasukan','Pengeluaran')),
  category text not null,
  subcategory text,
  description text not null,
  partner text,
  amount numeric(18,2) not null default 0 check (amount >= 0),
  method text not null check (method in ('Cash','Transfer','Giro')),
  status text not null default 'Lunas' check (status in ('Lunas','Belum Lunas','Sebagian')),
  reference text,
  created_at timestamptz not null default now()
);

-- Profil dan hak akses pengguna aplikasi.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'accounting' check (role in ('admin','accounting','manager')),
  created_at timestamptz not null default now()
);


-- Data aset tetap perusahaan.
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  name text not null,
  code text,
  category text not null,
  location text,
  value numeric(18,2) not null default 0 check (value >= 0),
  condition text not null default 'Baik' check (condition in ('Baik','Perlu perbaikan','Rusak')),
  created_at timestamptz not null default now()
);

create index if not exists transactions_date_idx on public.transactions(date);
create index if not exists assets_date_idx on public.assets(date);

alter table public.transactions enable row level security;
alter table public.assets enable row level security;
alter table public.profiles enable row level security;

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where user_id = auth.uid() limit 1;
$$;

create or replace function public.handle_new_accounting_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, role)
  values (new.id, 'accounting')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_accounting on auth.users;
create trigger on_auth_user_created_accounting
after insert on auth.users
for each row execute procedure public.handle_new_accounting_user();

-- Buat profil untuk akun yang mungkin sudah terdaftar sebelum trigger dibuat.
insert into public.profiles (user_id, role)
select id, 'accounting' from auth.users
on conflict (user_id) do nothing;

-- Hapus kebijakan lama agar file ini aman dijalankan ulang.
drop policy if exists "authenticated users can read transactions" on public.transactions;
drop policy if exists "authenticated users can insert transactions" on public.transactions;
drop policy if exists "authenticated users can update transactions" on public.transactions;
drop policy if exists "authenticated users can delete transactions" on public.transactions;
drop policy if exists "accounting users can read transactions" on public.transactions;
drop policy if exists "admin and accounting can insert transactions" on public.transactions;
drop policy if exists "admin and accounting can update transactions" on public.transactions;
drop policy if exists "admin and accounting can delete transactions" on public.transactions;
drop policy if exists "users can read own profile" on public.profiles;
drop policy if exists "admins can read all profiles" on public.profiles;
drop policy if exists "authenticated users can read assets" on public.assets;
drop policy if exists "admin and accounting can insert assets" on public.assets;
drop policy if exists "admin and accounting can update assets" on public.assets;
drop policy if exists "admin and accounting can delete assets" on public.assets;

create policy "accounting users can read transactions"
on public.transactions for select to authenticated
using (auth.uid() is not null);

create policy "admin and accounting can insert transactions"
on public.transactions for insert to authenticated
with check (public.current_app_role() in ('admin','accounting'));

create policy "admin and accounting can update transactions"
on public.transactions for update to authenticated
using (public.current_app_role() in ('admin','accounting'))
with check (public.current_app_role() in ('admin','accounting'));

create policy "admin and accounting can delete transactions"
on public.transactions for delete to authenticated
using (public.current_app_role() in ('admin','accounting'));

create policy "users can read own profile"
on public.profiles for select to authenticated
using (user_id = auth.uid());

create policy "admins can read all profiles"
on public.profiles for select to authenticated
using (public.current_app_role() = 'admin');

-- Setelah membuat akun pertama melalui Supabase Authentication,
-- ubah role akun tersebut menjadi admin dengan SQL:
-- update public.profiles
-- set role = 'admin'
-- where user_id = (select id from auth.users where email = 'EMAIL_ADMIN_ANDA');
--
-- Role manager hanya dapat membaca transaksi. Role accounting dapat
-- membaca, menambah, mengubah, dan menghapus transaksi.

create policy "authenticated users can read assets"
on public.assets for select to authenticated
using (auth.uid() is not null);

create policy "admin and accounting can insert assets"
on public.assets for insert to authenticated
with check (public.current_app_role() in ('admin','accounting'));

create policy "admin and accounting can update assets"
on public.assets for update to authenticated
using (public.current_app_role() in ('admin','accounting'))
with check (public.current_app_role() in ('admin','accounting'));

create policy "admin and accounting can delete assets"
on public.assets for delete to authenticated
using (public.current_app_role() in ('admin','accounting'));

-- Jalankan di Supabase SQL Editor untuk menyiapkan penyimpanan transaksi online.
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
alter table public.transactions enable row level security;
-- Kebijakan awal untuk pengembangan/demo: pengguna terautentikasi dapat membaca dan mengelola transaksi.
-- Aktifkan Supabase Auth dan buat akun pengguna sebelum aplikasi dipakai bersama.
create policy "authenticated users can read transactions" on public.transactions for select to authenticated using (true);
create policy "authenticated users can insert transactions" on public.transactions for insert to authenticated with check (true);
create policy "authenticated users can update transactions" on public.transactions for update to authenticated using (true) with check (true);
create policy "authenticated users can delete transactions" on public.transactions for delete to authenticated using (true);

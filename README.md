# Accounting — PT. ABDI PUTRA PRATAMA

Aplikasi pencatatan akuntansi dengan antarmuka soft pink, dibuat menggunakan React + Vite.

## Fitur versi awal
- Dashboard ringkasan pemasukan, pengeluaran, saldo bersih, dan aset.
- Input transaksi pemasukan/pengeluaran.
- Kategori akuntansi dan subkategori.
- Metode pembayaran Cash, Transfer, dan Giro.
- Status Lunas, Belum Lunas, dan Sebagian.
- Pembelian cash, daftar aset, ringkasan hutang/piutang.
- Laporan bulanan dan ekspor CSV yang dapat dibuka di Excel.
- Pengaturan nama dan logo perusahaan.
- Mode penyimpanan lokal serta dukungan koneksi Supabase melalui environment variables.

## Konfigurasi Supabase proyek PT Abdi Putra Pratama

Project URL yang digunakan aplikasi:

`https://xuwyrtpybwipnisjhmed.supabase.co`

**Penting:** gunakan URL dasar di atas, jangan tambahkan `/rest/v1/`.

Nama variabel yang harus diisi:
- `VITE_SUPABASE_URL` = `https://xuwyrtpybwipnisjhmed.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = Publishable key yang diawali `sb_publishable_`

Jangan pernah menggunakan `service_role` atau `sb_secret` pada aplikasi browser. Jangan menempelkan key ke kode sumber atau commit file `.env.local` ke GitHub.

## Menjalankan secara lokal
1. Install Node.js versi LTS.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local` di folder utama proyek.
4. Buka `.env.local` dan isi `VITE_SUPABASE_URL` serta `VITE_SUPABASE_ANON_KEY` dengan nilai di atas.
5. Jalankan `npm run dev`.

## Menyiapkan database online
1. Buka proyek Supabase PT Abdi Putra Pratama.
2. Buka SQL Editor, lalu jalankan isi `supabase/schema.sql` jika skema belum dibuat.
3. Pastikan tabel dan kebijakan Row Level Security (RLS) sesuai kebutuhan aplikasi.
4. Buat akun pengguna melalui Supabase Authentication jika login sudah diimplementasikan.
5. Jalankan aplikasi ulang setelah variabel lingkungan diisi.

**Status versi saat ini:** integrasi Supabase pada aplikasi masih tahap awal. Belum ada halaman login dan role Admin/Accounting/Manager; kebijakan RLS yang ada belum menjadi pembatasan akses per perusahaan/pengguna. Data aset masih disimpan lokal di browser. Jangan gunakan aplikasi ini untuk data keuangan produksi atau membuka akses publik sebelum autentikasi, sinkronisasi data, dan kebijakan RLS diselesaikan serta diuji.

## Deploy
Repository ini dapat di-deploy sebagai proyek Vite pada layanan hosting yang mendukung GitHub. Pengaturan build:
- Build command: `npm run build`
- Output directory: `dist`

Tambahkan environment variables berikut pada layanan hosting:
- `VITE_SUPABASE_URL` = `https://xuwyrtpybwipnisjhmed.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = Publishable key Supabase

Jangan memasukkan publishable key ke commit GitHub; masukkan melalui pengaturan environment variables pada hosting atau file lokal `.env.local`.


### Catatan nilai koneksi yang diberikan
Nilai panjang yang diawali `eyJ...` adalah format key JWT anon/public, bukan Project URL. Project URL untuk proyek ini tetap `https://xuwyrtpybwipnisjhmed.supabase.co`. Simpan key anon/public di file lokal `.env.local` atau environment variables layanan hosting, bukan di file kode atau commit GitHub. Pastikan RLS aktif dan kebijakan akses diuji; key anon tidak menggantikan autentikasi pengguna.


## Deploy ke Netlify
Repository sudah memiliki file `netlify.toml` untuk pengaturan build Netlify.
1. Masuk ke Netlify dan pilih **Add new site** → **Import an existing project**.
2. Pilih GitHub, lalu pilih repository `Haninr31/ACCOUNTING`.
3. Pengaturan build otomatis membaca `netlify.toml`: command `npm run build`, folder hasil `dist`.
4. Di pengaturan site Netlify, buka **Environment variables** dan tambahkan:
   - `VITE_SUPABASE_URL` = `https://xuwyrtpybwipnisjhmed.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = isi dengan publishable key yang diberikan pemilik proyek.
5. Jalankan deploy.

Jangan menaruh key di file kode, README, atau commit GitHub. Masukkan key hanya pada pengaturan environment variables Netlify atau file lokal `.env.local` yang tidak di-commit.

## Login dan hak akses pengguna
- Aplikasi sekarang menampilkan login email dan password dari Supabase Auth.
- Buat akun melalui Supabase Dashboard → Authentication → Users → Add user.
- Jalankan ulang seluruh `supabase/schema.sql` di SQL Editor untuk membuat tabel profil, profil otomatis, dan aturan akses database.
- Akun baru otomatis mendapat role `accounting`.
- Untuk menjadikan akun pertama sebagai Admin, jalankan SQL berikut di Supabase SQL Editor (ganti alamat email):
  ```sql
  update public.profiles
  set role = 'admin'
  where user_id = (select id from auth.users where email = 'EMAIL_ADMIN_ANDA');
  ```
- Role `admin` dan `accounting` dapat mengelola transaksi. Role `manager` hanya dapat membaca transaksi.
- Untuk menjadikan pengguna sebagai Manager, jalankan:
  ```sql
  update public.profiles
  set role = 'manager'
  where user_id = (select id from auth.users where email = 'EMAIL_MANAGER_ANDA');
  ```

**Catatan:** Hak akses transaksi ditegakkan oleh kebijakan database Supabase (RLS), bukan hanya tampilan aplikasi. Versi ini belum memiliki pengaturan pengguna/role dari dalam aplikasi, pemisahan data multi-perusahaan, dan penyimpanan aset ke Supabase. Akun dibuat dan role diatur melalui Supabase Dashboard/SQL Editor.

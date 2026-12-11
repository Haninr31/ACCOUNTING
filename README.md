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

## Menjalankan secara lokal
1. Install Node.js versi LTS.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local` di folder utama proyek.
4. Isi `VITE_SUPABASE_URL` dengan Project URL (contoh `https://xxxx.supabase.co`, tanpa `/rest/v1/`).
5. Isi `VITE_SUPABASE_ANON_KEY` dengan Publishable key (`sb_publishable_...`) atau legacy anon key. Jangan gunakan `service_role` atau `sb_secret`.
6. Jalankan `npm run dev`.

## Menyiapkan database online
1. Buat proyek di https://supabase.com/.
2. Buka SQL Editor, lalu jalankan isi `supabase/schema.sql`.
3. Salin Project URL (tanpa `/rest/v1/`) dan Publishable key/anon key ke `.env.local`.
4. Buat akun pengguna melalui Supabase Authentication.
5. Jalankan aplikasi ulang.

**Penting:** Sampai Supabase dikonfigurasi, data disimpan di browser/perangkat yang digunakan dan belum dibagikan antar pengguna. Login multi-user, pembatasan hak akses Admin/Accounting/Manager, upload bukti transaksi, pengelolaan saldo hutang/piutang dan alur persetujuan belum diaktifkan pada versi awal ini. Tinjau kebijakan keamanan database dan RLS sebelum memasukkan data keuangan produksi.

## Deploy
Hubungkan repository ini ke Vercel atau Netlify sebagai proyek Vite. Build command: `npm run build`; output directory: `dist`. Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di pengaturan environment variables proyek hosting.

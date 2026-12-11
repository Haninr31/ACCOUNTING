# Accounting — PT. ABDI PUTRA PRATAMA

Aplikasi pencatatan akuntansi React + Vite dengan tampilan soft pink. Kode sumber dikelola di GitHub dan database serta autentikasi menggunakan Supabase.

## Layanan yang digunakan
- GitHub: menyimpan dan mengembangkan kode aplikasi.
- Supabase: database transaksi, autentikasi email/password, dan hak akses Admin/Accounting/Manager.

Sesuai keputusan pemilik, proyek ini hanya menggunakan GitHub dan Supabase. Tidak ada konfigurasi Netlify atau Vercel.

## Menjalankan aplikasi
GitHub menyimpan kode, sedangkan Supabase menyediakan database dan autentikasi. Keduanya saja tidak menjalankan aplikasi React sebagai website. Untuk membuka aplikasi saat pengembangan, jalankan di komputer dengan Node.js:
1. Install Node.js versi LTS.
2. Unduh/clone repository ini.
3. Jalankan `npm install`.
4. Buat file `.env.local` dari `.env.example`.
5. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
6. Jalankan `npm run dev` dan buka alamat lokal yang ditampilkan di terminal.

## Konfigurasi Supabase
Project URL:
`https://xuwyrtpybwipnisjhmed.supabase.co`

Jalankan file `supabase/schema.sql` di Supabase → SQL Editor untuk membuat tabel transaksi, profil, trigger akun baru, dan kebijakan Row Level Security (RLS).

Buat pengguna melalui Supabase → Authentication → Users → Add user. Akun baru otomatis mendapat role `accounting`. Atur role Admin atau Manager melalui SQL Editor. Contoh:
```sql
update public.profiles
set role = 'admin'
where user_id = (select id from auth.users where email = 'EMAIL_ADMIN');
```

Role `admin` dan `accounting` dapat mengelola transaksi. Role `manager` hanya dapat membaca transaksi. Kebijakan ini ditegakkan oleh RLS di Supabase.

## Keamanan
- Gunakan hanya Supabase Publishable key (atau anon public key lama) pada aplikasi browser.
- Jangan pernah menggunakan `service_role` atau `sb_secret` pada frontend.
- Jangan menaruh key pada source code atau commit ke GitHub. File `.env.local` sudah dikecualikan melalui `.gitignore`.
- Publishable key memang dapat terlihat oleh browser; keamanan data bergantung pada Auth dan kebijakan RLS.

## Status fitur saat ini
- Login email/password Supabase.
- Peran Admin, Accounting, dan Manager pada database.
- Dashboard, input transaksi, pembelian cash, ringkasan hutang/piutang, laporan bulanan, ekspor CSV.
- Data aset dan identitas/logo perusahaan pada versi ini masih tersimpan di browser, belum disinkronkan ke Supabase.
- Pengaturan pengguna dari dalam aplikasi, upload bukti transaksi, rincian pembayaran hutang/piutang, dan pemisahan data multi-perusahaan belum tersedia.

Aplikasi masih tahap pengembangan. Uji login, akses peran, dan sinkronisasi sebelum memasukkan data keuangan operasional.

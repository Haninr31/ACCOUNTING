# Accounting — PT. ABDI PUTRA PRATAMA

Aplikasi akuntansi berbasis React + Vite dengan tampilan soft pink. Kode disimpan di GitHub dan data/login menggunakan Supabase.

## Layanan yang digunakan
- GitHub: menyimpan kode sumber dan menjalankan proses build/publikasi melalui GitHub Actions + GitHub Pages.
- Supabase: database transaksi, autentikasi email/password, dan hak akses Admin/Accounting/Manager.

Tidak menggunakan Netlify atau Vercel.

## Menyiapkan GitHub Pages
1. Pastikan repository berada pada branch `main`.
2. Di GitHub buka **Settings → Secrets and variables → Actions → New repository secret**.
3. Tambahkan dua secret berikut:
   - `VITE_SUPABASE_URL` = `https://xuwyrtpybwipnisjhmed.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = Publishable key proyek Supabase (diawali `sb_publishable_`).
4. Buka **Settings → Pages** dan pilih **GitHub Actions** pada bagian Build and deployment.
5. Buka tab **Actions**, pilih workflow **Build and publish Accounting to GitHub Pages**, lalu jalankan **Run workflow**. Workflow juga berjalan otomatis setiap ada commit ke branch `main`.
6. Jika proses berhasil, alamat website akan tampil pada **Settings → Pages**. Format alamat untuk repository ini adalah `https://haninr31.github.io/ACCOUNTING/`.

**Catatan akses repository:** GitHub Pages pada repository private memerlukan paket GitHub yang mendukung Pages untuk repository private. Pada GitHub Free, Pages tersedia untuk repository public. Repository ini jangan diubah menjadi public tanpa persetujuan pemilik karena siapa pun dapat melihat kode sumbernya. Jika akun GitHub belum mendukung Pages untuk repository private, pemilik perlu memilih apakah akan mengubah visibilitas repository menjadi public atau menggunakan paket GitHub yang mendukung private Pages.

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
- Simpan nilai koneksi pada GitHub Actions Secrets, bukan pada source code/README.
- RLS harus aktif. Publishable key memang dapat terlihat oleh browser; keamanan data bergantung pada Auth dan kebijakan RLS.

## Status fitur saat ini
- Login email/password Supabase.
- Peran Admin, Accounting, dan Manager pada database.
- Dashboard, input transaksi, pembelian cash, ringkasan hutang/piutang, laporan bulanan, ekspor CSV.
- Data aset dan identitas/logo perusahaan pada versi ini masih tersimpan di browser, belum disinkronkan ke Supabase.
- Pengaturan pengguna dari dalam aplikasi, upload bukti transaksi, rincian pembayaran hutang/piutang, dan pemisahan data multi-perusahaan belum tersedia.

Aplikasi masih tahap pengembangan. Uji login, akses peran, dan sinkronisasi sebelum memasukkan data keuangan operasional.

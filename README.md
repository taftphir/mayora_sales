# Upload Manager - EPR & LBP Data Management

Aplikasi manajemen data untuk mengupload dan mengelola file Excel EPR dan LBP Master ke database dengan sistem autentikasi dan kontrol akses berbasis role.

## Fitur

- ✅ **Autentikasi User**: Login dan registrasi dengan email/password
- ✅ **Upload File Excel**: Upload file EPR.xlsx dan LBP master.xlsx
- ✅ **Manajemen Data**: Tampilan tabel data EPR dan LBP dengan fitur delete
- ✅ **Role-Based Access Control**:
  - User biasa hanya bisa melihat data yang mereka upload sendiri
  - Admin bisa melihat semua data dari semua user
- ✅ **Row Level Security (RLS)**: Keamanan data di level database
- ✅ **Real-time Updates**: Data selalu up-to-date

## Teknologi yang Digunakan

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Excel Processing**: xlsx library
- **Icons**: Lucide React

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Buat file `.env` di root project dengan konten:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Dapatkan kredensial dari dashboard Supabase Anda.

### 3. Database Setup

Database schema sudah otomatis dibuat dengan tabel:
- `user_profiles` - Data profil user dengan tipe (admin/user)
- `epr_data` - Data dari file EPR.xlsx
- `lbp_data` - Data dari file LBP master.xlsx

### 4. Membuat User Admin (Opsional)

Setelah registrasi user pertama, Anda bisa mengubahnya menjadi admin melalui Supabase SQL Editor:

```sql
UPDATE user_profiles
SET user_type = 'admin'
WHERE id = 'user_id_here';
```

### 5. Jalankan Aplikasi

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

## Cara Penggunaan

### 1. Registrasi/Login
- Buka aplikasi
- Daftar dengan email dan password
- Atau login jika sudah punya akun

### 2. Upload File
- Klik tab "Upload File"
- Pilih file Excel untuk EPR atau LBP Master
- File akan otomatis diproses dan data disimpan ke database

### 3. Melihat Data
- Klik tab "Data EPR" untuk melihat data EPR
- Klik tab "Data LBP Master" untuk melihat data LBP
- User biasa hanya melihat data mereka sendiri
- Admin melihat semua data + informasi uploader

### 4. Menghapus Data
- Klik icon trash pada baris data yang ingin dihapus
- Konfirmasi penghapusan
- User hanya bisa hapus data sendiri, admin bisa hapus semua data

## Format File Excel

### EPR.xlsx
Kolom yang diharapkan:
- NO
- TANGGAL
- NAMA CUSTOMER
- PIC
- NO TELP
- PRODUK
- KETERANGAN

### LBP master.xlsx
Kolom yang diharapkan:
- NO
- TGL MASUK
- STATUS
- NAMA CUSTOMER
- JENIS UNIT
- TYPE UNIT
- NO RANGKA
- NO MESIN
- NOPOL
- TAHUN
- WARNA
- NAMA STNK
- KELENGKAPAN
- ANALISA AWAL
- PIC ESTIMATOR
- TGL ESTIMASI
- APPROVED CUSTOMER
- PIC WORKSHOP
- TGL MULAI KERJA
- TGL SELESAI KERJA
- TGL CUCI BODY
- TGL QC
- PIC QC
- TGL KIRIM
- KETERANGAN

## Security

- ✅ Row Level Security (RLS) aktif di semua tabel
- ✅ User hanya bisa akses data mereka sendiri (kecuali admin)
- ✅ Autentikasi wajib untuk semua operasi database
- ✅ Password di-hash oleh Supabase Auth
- ✅ Validasi data di client dan server

## Build Production

```bash
npm run build
```

File production akan tersimpan di folder `dist/`

## Troubleshooting

### Error: Missing Supabase environment variables
- Pastikan file `.env` sudah dibuat
- Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sudah diisi
- Restart dev server setelah menambah env variables

### Data tidak muncul setelah upload
- Pastikan format kolom Excel sesuai dengan yang diharapkan
- Cek browser console untuk error
- Pastikan user sudah login

### User tidak bisa melihat data mereka
- Pastikan RLS policy sudah aktif di Supabase
- Cek apakah user_id cocok dengan uploaded_by di tabel

## License

MIT

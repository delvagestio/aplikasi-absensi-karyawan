# PRD — Project Requirements Document

## 1. Overview

Aplikasi ini dibuat untuk mencatat kehadiran seluruh karyawan secara digital, mulai dari tim gudang, backoffice, hingga management. Saat ini pencatatan absensi manual sulit dirapikan, terutama untuk karyawan lapangan/gudang, dan HR membutuhkan rekap kehadiran yang cepat serta bisa ditarik datanya. Manajemen juga membutuhkan gambaran performa kehadiran per divisi.

Aplikasi terdiri dari:

- **Aplikasi mobile** yang bisa diinstal di Android/iOS untuk karyawan melakukan absensi masuk dan pulang.
- **Akses web fallback** bagi karyawan yang handphonenya tidak mendukung aplikasi mobile.
- **Web HRIS** untuk HR dan manajemen melihat rekap, mengelola data, mengatur hak akses, dan mengekspor data.

Tujuan utama:

1. Karyawan bisa absen dari HP dengan bukti **selfie + lokasi GPS** yang dibatasi radius kantor.
2. Setiap divisi bisa memiliki **jam kerja/shift sendiri**.
3. HR bisa melihat dan mengekspor rekap kehadiran.
4. Manajemen bisa melihat performa kehadiran per divisi.
5. Hak akses tiap akun diatur sesuai peran kerja.
6. Aplikasi dan database dapat dijalankan di homeserver menggunakan Docker.

Pengembangan dilakukan bertahap: Phase 1 fokus pada absensi lengkap, Phase 2 HRIS sederhana dengan dashboard dan cuti, Phase 3 payroll sederhana dan fitur lanjutan.

## 2. Requirements

- Aplikasi mobile harus dapat diinstal di Android dan iOS.
- Karyawan yang tidak bisa memakai aplikasi mobile tetap bisa absen melalui web.
- Absensi masuk/pulang wajib memakai selfie dan lokasi GPS.
- Lokasi absensi harus divalidasi terhadap radius kantor yang ditentukan.
- Jam kerja/shift dapat diatur per divisi, termasuk toleransi keterlambatan.
- Web HRIS menampilkan rekap kehadiran harian dan bulanan.
- Data kehadiran dapat diekspor untuk kebutuhan HR.
- Sistem memiliki role management: minimal Karyawan, Atasan/Manajer, HR Admin, dan Management.
- Login dibuat sederhana, tetapi aman: password tidak disimpan mentah, sesi terlindungi, validasi dilakukan di server, dan aktivitas penting tercatat.
- Aplikasi dan database dijalankan di homeserver dengan Docker.
- PostgreSQL digunakan sebagai database utama.
- Phase 1 harus selesai dan stabil sebelum masuk Phase 2.
- Phase 2 menambahkan dashboard performa kehadiran dan pengajuan cuti/izin.
- Phase 3 menambahkan payroll sederhana dan slip gaji.
- Tampilan web HRIS diarahkan sederhana dan rapi seperti aplikasi HRIS pada umumnya, dengan referensi pengalaman pengguna Talenta.

## 3. Core Features

### Phase 1 — Absensi Lengkap

- **Login aman dan sederhana**  
  Karyawan, HR, manajer, dan management masuk menggunakan akun masing-masing. Tampilan login dibuat ringkas, tetapi keamanan tetap dijaga.

- **Role management dan hak akses**  
  HR Admin dapat mengatur role dan hak akses tiap akun sesuai kebutuhan kerja, misalnya karyawan hanya bisa absen dan melihat riwayat pribadi, atasan bisa melihat tim, HR bisa mengelola data, dan management bisa melihat dashboard.

- **Absensi masuk dan pulang dari HP**  
  Karyawan melakukan absen masuk dan pulang melalui aplikasi mobile. Jika tidak memungkinkan, karyawan dapat menggunakan akses web.

- **Bukti selfie dan lokasi GPS dengan radius kantor**  
  Setiap absensi menyertakan foto selfie dan lokasi GPS. Sistem memvalidasi apakah lokasi berada dalam radius kantor yang ditentukan.

- **Pengaturan jam kerja per divisi**  
  Setiap divisi dapat memiliki shift/jam kerja sendiri, hari kerja, dan toleransi keterlambatan.

- **Data karyawan, divisi, dan lokasi kantor**  
  HR dapat mengelola data karyawan, divisi, posisi, atasan, serta lokasi kantor beserta radius absensinya.

- **Rekap kehadiran di web HRIS**  
  HR dapat melihat kehadiran harian/bulanan, memfilter berdasarkan divisi, karyawan, tanggal, dan status kehadiran.

- **Detail bukti absensi**  
  HR dapat melihat detail absensi termasuk waktu masuk/pulang, selfie, lokasi, status terlambat, dan durasi kerja.

- **Ekspor data kehadiran**  
  HR dapat menarik data kehadiran dalam format yang umum digunakan, seperti CSV/Excel.

- **Keamanan dan audit dasar**  
  Sistem mencatat aktivitas penting seperti login, perubahan role, perubahan data karyawan, dan ekspor data.

### Phase 2 — HRIS Sederhana

- **Dashboard performa kehadiran**  
  HR dan management dapat melihat ringkasan kehadiran per divisi, tren keterlambatan, tingkat absen, dan rekap bulanan.

- **Filter dan tampilan per divisi**  
  Dashboard dapat difilter berdasarkan divisi, periode, dan status kehadiran agar manajemen mudah mengevaluasi performa.

- **Pengajuan cuti/izin**  
  Karyawan dapat mengajukan cuti atau izin melalui mobile/web.

- **Persetujuan cuti/izin**  
  Atasan atau HR dapat menyetujui atau menolak pengajuan. Status pengajuan terlihat oleh karyawan.

- **Rekap cuti/izin**  
  HR dapat melihat riwayat dan rekap pengajuan cuti/izin karyawan.

### Phase 3 — HRIS Lanjutan

- **Payroll sederhana**  
  HR dapat memproses payroll berdasarkan gaji pokok, potongan keterlambatan/absen, dan lembur.

- **Slip gaji**  
  Sistem menghasilkan slip gaji sederhana yang dapat dilihat atau diunduh oleh karyawan.

- **Pengembangan fitur HRIS lanjutan**  
  Fitur next-level lain dapat ditambahkan setelah payroll dasar stabil, sesuai prioritas kebutuhan perusahaan.

## 4. User Flow

### Phase 1 — Absensi dan Rekap

1. HR Admin menyiapkan data divisi, shift/jam kerja, lokasi kantor, radius absensi, akun karyawan, dan role.
2. Karyawan menginstal aplikasi mobile atau membuka web fallback.
3. Karyawan login menggunakan akun yang diberikan.
4. Karyawan menekan tombol absen masuk.
5. Aplikasi meminta izin kamera dan lokasi.
6. Karyawan mengambil selfie, lalu sistem mengecek lokasi terhadap radius kantor.
7. Jika valid, absensi masuk tersimpan dan karyawan melihat status kehadiran.
8. Saat pulang, karyawan melakukan absen pulang dengan cara yang sama.
9. HR membuka web HRIS untuk melihat rekap kehadiran.
10. HR memfilter data berdasarkan tanggal, divisi, atau status, lalu mengekspor data jika diperlukan.
11. HR Admin dapat mengubah role/hak akses, shift, divisi, dan lokasi kantor sesuai kebutuhan.

### Phase 2 — Dashboard dan Cuti

1. Karyawan membuka menu cuti/izin.
2. Karyawan mengisi jenis cuti, tanggal, alasan, dan lampiran jika diperlukan.
3. Pengajuan masuk ke atasan/HR untuk disetujui atau ditolak.
4. Karyawan melihat status pengajuan.
5. HR dan management membuka dashboard performa kehadiran.
6. Dashboard menampilkan rekap per divisi, tren keterlambatan, tingkat absen, dan rekap bulanan.

### Phase 3 — Payroll

1. HR membuka menu payroll dan memilih periode.
2. Sistem mengambil data kehadiran, keterlambatan, absen, dan lembur.
3. HR meninjau perhitungan gaji pokok, potongan, dan lembur.
4. HR memproses payroll.
5. Sistem menghasilkan slip gaji.
6. Karyawan dapat melihat slip gaji melalui aplikasi/web.

## 5. Architecture

Sistem berjalan di homeserver menggunakan Docker.

Komponen utama:

- **Frontend Expo**  
  Digunakan untuk aplikasi mobile Android/iOS, web fallback karyawan, dan web HRIS berbasis Expo Web/React.

- **Backend Express**  
  Menyediakan API untuk login, absensi, validasi radius, rekap, ekspor, cuti, dashboard, payroll, dan role management.

- **PostgreSQL**  
  Menyimpan data pengguna, role, karyawan, divisi, shift, absensi, cuti, payroll, dan audit.

- **Penyimpanan file lokal**  
  Foto selfie absensi dan file slip gaji disimpan di volume Docker pada homeserver.

- **Reverse proxy dan HTTPS**  
  Akses dari luar homeserver dilindungi HTTPS, firewall, dan pembatasan akses yang sesuai.

```mermaid
sequenceDiagram
    participant K as Karyawan (Mobile/Web)
    participant H as HR / Manajer (Web HRIS)
    participant A as API Express
    participant DB as PostgreSQL
    participant F as File Storage (Docker Volume)

    K->>A: Login aman
    A->>DB: Cek akun, role, dan hak akses
    A-->>K: Sesi login

    K->>A: Absen masuk + selfie + GPS
    A->>A: Validasi shift, jam kerja, dan radius kantor
    A->>F: Simpan foto selfie
    A->>DB: Simpan attendance_records
    A-->>K: Status absen masuk

    K->>A: Absen pulang + selfie + GPS
    A->>DB: Perbarui attendance_records
    A-->>K: Status absen pulang

    H->>A: Lihat rekap / ekspor data
    A->>DB: Ambil data kehadiran
    A-->>H: Rekap dan file ekspor

    H->>A: Atur role, divisi, shift, lokasi
    A->>DB: Simpan pengaturan

    H->>A: Dashboard performa & approval cuti (Phase 2)
    A->>DB: Ambil rekap / simpan approval

    H->>A: Jalankan payroll (Phase 3)
    A->>DB: Simpan payroll_runs & payslips
    A-->>H: Slip gaji
```

## 6. Database Schema

Tipe data mengikuti PostgreSQL. ID utama menggunakan UUID.

- **users**  
  `id` UUID PK, `email` VARCHAR unik, `password_hash` TEXT, `full_name` VARCHAR, `role_id` UUID FK ke roles, `is_active` BOOLEAN, `last_login_at` TIMESTAMPTZ, `created_at` TIMESTAMPTZ, `updated_at` TIMESTAMPTZ.  
  Menyimpan akun login dan role pengguna.

- **roles**  
  `id` UUID PK, `name` VARCHAR, `description` TEXT, `is_system` BOOLEAN.  
  Menyimpan daftar role seperti Karyawan, Atasan, HR Admin, Management.

- **permissions**  
  `id` UUID PK, `code` VARCHAR unik, `name` VARCHAR, `description` TEXT.  
  Menyimpan daftar izin akses, misalnya melihat rekap, mengelola karyawan, mengekspor data.

- **role_permissions**  
  `role_id` UUID FK, `permission_id` UUID FK.  
  Menghubungkan role dengan izin akses yang dimiliki.

- **divisions**  
  `id` UUID PK, `name` VARCHAR, `code` VARCHAR unik, `description` TEXT, `is_active` BOOLEAN.  
  Menyimpan data divisi seperti gudang, backoffice, management.

- **office_locations**  
  `id` UUID PK, `name` VARCHAR, `address` TEXT, `latitude` NUMERIC(10,7), `longitude` NUMERIC(10,7), `radius_meters` INTEGER, `timezone` VARCHAR, `is_active` BOOLEAN.  
  Menyimpan lokasi kantor dan radius absensi.

- **shifts**  
  `id` UUID PK, `division_id` UUID FK, `name` VARCHAR, `start_time` TIME, `end_time` TIME, `work_days` JSONB, `late_tolerance_minutes` INTEGER, `is_active` BOOLEAN.  
  Menyimpan jam kerja/shift per divisi.

- **employees**  
  `id` UUID PK, `user_id` UUID FK unik ke users, `employee_code` VARCHAR unik, `full_name` VARCHAR, `division_id` UUID FK, `office_location_id` UUID FK, `shift_id` UUID FK, `position` VARCHAR, `manager_id` UUID FK ke employees, `join_date` DATE, `status` VARCHAR, `phone` VARCHAR, `created_at` TIMESTAMPTZ, `updated_at` TIMESTAMPTZ.  
  Menyimpan profil karyawan, divisi, shift, lokasi kerja, dan atasan.

- **attendance_records**  
  `id` UUID PK, `employee_id` UUID FK, `shift_id` UUID FK, `attendance_date` DATE, `clock_in_at` TIMESTAMPTZ, `clock_out_at` TIMESTAMPTZ, `clock_in_lat` NUMERIC(10,7), `clock_in_lng` NUMERIC(10,7), `clock_out_lat` NUMERIC(10,7), `clock_out_lng` NUMERIC(10,7), `clock_in_photo_url` TEXT, `clock_out_photo_url` TEXT, `status` VARCHAR, `late_minutes` INTEGER, `work_minutes` INTEGER, `overtime_minutes` INTEGER, `source` VARCHAR, `notes` TEXT, `created_at` TIMESTAMPTZ, `updated_at` TIMESTAMPTZ.  
  Menyimpan absensi masuk/pulang, bukti selfie, lokasi, status, keterlambatan, dan lembur. Kombinasi `employee_id` + `attendance_date` dibuat unik.

- **leave_requests**  
  `id` UUID PK, `employee_id` UUID FK, `leave_type` VARCHAR, `start_date` DATE, `end_date` DATE, `reason` TEXT, `attachment_url` TEXT, `status` VARCHAR, `requested_at` TIMESTAMPTZ, `approved_by` UUID FK ke users, `approved_at` TIMESTAMPTZ, `rejection_reason` TEXT.  
  Menyimpan pengajuan cuti/izin dan status persetujuannya.

- **leave_balances**  
  `id` UUID PK, `employee_id` UUID FK, `year` INTEGER, `leave_type` VARCHAR, `entitled_days` NUMERIC(5,1), `used_days` NUMERIC(5,1), `created_at` TIMESTAMPTZ, `updated_at` TIMESTAMPTZ.  
  Menyimpan saldo cuti karyawan per tahun dan jenis cuti.

- **payroll_runs**  
  `id` UUID PK, `period_month` INTEGER, `period_year` INTEGER, `status` VARCHAR, `created_by` UUID FK ke users, `created_at` TIMESTAMPTZ, `finalized_at` TIMESTAMPTZ.  
  Menyimpan proses payroll per periode.

- **payslips**  
  `id` UUID PK, `payroll_run_id` UUID FK, `employee_id` UUID FK, `base_salary` NUMERIC(12,2), `overtime_pay` NUMERIC(12,2), `late_deduction` NUMERIC(12,2), `absence_deduction` NUMERIC(12,2), `other_deduction` NUMERIC(12,2), `net_salary` NUMERIC(12,2), `status` VARCHAR, `slip_file_url` TEXT, `generated_at` TIMESTAMPTZ.  
  Menyimpan rincian gaji dan slip gaji karyawan.

- **audit_logs**  
  `id` UUID PK, `user_id` UUID FK nullable, `action` VARCHAR, `entity_type` VARCHAR, `entity_id` UUID, `ip_address` INET, `metadata` JSONB, `created_at` TIMESTAMPTZ.  
  Menyimpan jejak aktivitas penting untuk keamanan dan audit.

```mermaid
erDiagram
    ROLES ||--o{ USERS : has
    ROLES ||--o{ ROLE_PERMISSIONS : maps
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted
    USERS ||--o| EMPLOYEES : profile
    DIVISIONS ||--o{ SHIFTS : has
    DIVISIONS ||--o{ EMPLOYEES : contains
    OFFICE_LOCATIONS ||--o{ EMPLOYEES : assigned
    SHIFTS ||--o{ EMPLOYEES : schedules
    EMPLOYEES ||--o{ ATTENDANCE_RECORDS : records
    EMPLOYEES ||--o{ LEAVE_REQUESTS : requests
    EMPLOYEES ||--o{ LEAVE_BALANCES : owns
    USERS ||--o{ LEAVE_REQUESTS : approves
    PAYROLL_RUNS ||--o{ PAYSLIPS : generates
    EMPLOYEES ||--o{ PAYSLIPS : receives
    USERS ||--o{ PAYROLL_RUNS : creates
    USERS ||--o{ AUDIT_LOGS : writes
    EMPLOYEES ||--o{ EMPLOYEES : manages
```

## 7. Tech Stack

Proyek ini menggunakan template **Starter Mobile v0.1.0 (NgodingPakeAI)** sebagai fondasi. Stack sudah dikunci dan tidak diganti:

- **Frontend:** Expo  
  Untuk aplikasi mobile Android/iOS, web fallback karyawan, dan web HRIS berbasis Expo Web/React.

- **Backend:** Express  
  Untuk API login, absensi, validasi GPS, rekap, ekspor, cuti, dashboard, payroll, dan role management.

- **Database:** PostgreSQL  
  Dijalankan di homeserver melalui Docker.

- **Deployment:** Docker  
  Aplikasi, API, database, dan penyimpanan file berjalan dalam container Docker dengan volume untuk data dan upload.

Setup awal framework, database, autentikasi dasar, dan deployment sudah tersedia dari template. Implementasi langsung menambahkan fitur absensi, HRIS, role management, cuti, dashboard, dan payroll di atas fondasi tersebut tanpa mengganti stack.

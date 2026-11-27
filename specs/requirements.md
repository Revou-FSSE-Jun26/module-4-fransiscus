# Spesifikasi Kebutuhan — RevoTask

## Persyaratan Non-Fungsional
* **NFR-1 (Keamanan & Otorisasi):** Kata sandi di-hash saat registrasi, autentikasi menggunakan JWT berbatas waktu, dan perubahan/penghapusan komentar hanya diizinkan bagi pemilik komentar.
* **NFR-2 (Responsivitas & Keandalan UI):** Aplikasi dapat digunakan tanpa terpotong atau tumpang tindih pada tampilan desktop maupun seluler, serta memberikan umpan balik error yang jelas kepada pengguna.
* **NFR-3 (Keterlacakan & Kualitas Kode):** Setiap persyaratan terpetakan ke desain dan tugas implementasi, serta perubahan skema database dikelola melalui migrasi (`flask db upgrade`).

---

## REQ-1: Autentikasi & Manajemen Profil Pengguna
* **AC-1.1:** Pengguna dapat mendaftar melalui `POST /api/auth/register` dan halaman `/register` dengan kata sandi yang di-hash.
* **AC-1.2:** Pengguna dapat masuk melalui `POST /api/auth/login` dan halaman `/login` untuk menerima token JWT berbatas waktu yang disimpan di `AuthContext`.
* **AC-1.3:** Pengguna terotentikasi dapat melihat profilnya melalui `GET /api/users/me` (tanpa kata sandi) dan memperbarui nama serta email melalui `PATCH /api/users/me` serta halaman `/profile`.

## REQ-2: Manajemen Papan (Boards) & Kolom (Columns)
* **AC-2.1:** Pengguna dapat membuat, melihat daftar, melihat detail papan beserta kolom dan kartu, mengubah nama, dan menghapus papan melalui `/api/boards` serta halaman `/` dan `/boards/[id]`.
* **AC-2.2:** Pengguna dapat menambah, mengubah nama, menghapus, dan menyusun ulang urutan kolom menggunakan strategi urutan `FLOAT` melalui endpoint `/api/boards/<id>/columns` dan `/api/columns/<id>`.

## REQ-3: Manajemen Kartu (Cards) & Drag-and-Drop
* **AC-3.1:** Kartu (`Card`) disimpan dengan primary key UUID, `created_at`, `updated_at`, `deleted_at`, serta urutan `db.Column(db.Float)`, dan dapat dibuat, diperbarui, maupun dihapus melalui endpoint `/api/columns/<id>/cards` dan `/api/cards/<id>`.
* **AC-3.2:** Memindahkan kartu antar kolom atau mengubah urutannya melalui `PATCH /api/cards/<id>/position` memvalidasi `column_id` (UUID) dan `order` (`float` positif) melalui `CardPositionSchema`.
* **AC-3.3:** Di frontend, pengguna dapat menyeret dan melepas kartu antar kolom melalui `hooks/useDragAndDrop.ts` dengan pembaruan optimistik, *rollback* saat gagal, dan tetap bertahan setelah *page reload*, serta melihat daftar kartu miliknya di `/my-tasks` (`GET /api/cards?assignee=me`).

## REQ-4: Komentar Kartu
* **AC-4.1:** Pengguna dapat melihat daftar komentar kartu (`GET /api/cards/<id>/comments`) dan menambahkan komentar baru (`POST /api/cards/<id>/comments`) melalui `CardDetailModal.tsx` dan `CommentList.tsx` di dalam `BaseModal.tsx`.
* **AC-4.2:** Hanya pemilik komentar yang dapat mengedit (`PATCH /api/comments/<id>`) atau menghapus (`DELETE /api/comments/<id>`) komentar miliknya.

## REQ-5: Notifikasi & Analitik Papan
* **AC-5.1:** Pengguna dapat mengambil notifikasi berhalaman (`GET /api/notifications` dengan `page` dan `per_page`) serta menandai notifikasi telah dibaca (`PATCH /api/notifications/<id>/read`), yang dipantau setiap 30 detik lewat `hooks/useNotifications.ts` dan ditampilkan di `NotificationBell.tsx`.
* **AC-5.2:** Endpoint `GET /api/boards/<id>/analytics` mengembalikan total kartu per kolom, kartu yang selesai minggu ini, dan aktivitas anggota menggunakan agregasi SQLAlchemy.
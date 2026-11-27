# Pedoman Backend — RevoTask

## 1. Struktur Modular Blueprint (`routes.py`, `service.py`, `schema.py`)
* **Aturan:** Setiap *blueprint* di `app/blueprints/` (`auth`, `boards`, `columns`, `cards`, `comments`, `notifications`, `analytics`, `users`) dipisah menjadi `routes.py` (handler HTTP & validasi input), `service.py` (logika bisnis & kueri/agregasi SQLAlchemy), dan `schema.py` (validasi & serialisasi payload).
* **Alasan:** Memisahkan lapisan HTTP dari logika bisnis dan validasi membuat kode lebih terstruktur, mudah dirawat, dan jelas tanggung jawabnya.
* **Contoh:** `PATCH /api/cards/<id>/position` di `app/blueprints/cards/routes.py` memvalidasi data lewat `CardPositionSchema` pada `schema.py` lalu memanggil fungsi pemindah posisi di `service.py`.

## 2. Amplop Respons JSON dan Kode Status HTTP Konsisten
* **Aturan:** Seluruh respons sukses mengembalikan format `{ "data": ... }` dan seluruh respons error mengembalikan format `{ "error": "..." }` dengan kode status HTTP yang tepat (`200`, `201`, `400`, `401`, `403`, `404`).
* **Alasan:** Memudahkan klien Next.js (`lib/apiClient.ts`) serta pengujian (`pytest` dan Postman) memproses hasil dan pesan error secara seragam.
* **Contoh:** Registrasi baru mengembalikan `201` dengan `{ "data": ... }`, input komentar kosong mengembalikan `400` dengan `{ "error": "..." }`, dan edit/hapus komentar oleh non-pemilik mengembalikan `403` dengan `{ "error": "..." }`.

## 3. Autentikasi JWT, Keamanan Kredensial, dan Otorisasi
* **Aturan:** Pendaftaran (`POST /api/auth/register`) meng-hash kata sandi, login (`POST /api/auth/login`) mengembalikan token JWT berbatas waktu, `GET /api/users/me` mengembalikan profil tanpa kata sandi, `PATCH /api/users/me` hanya memperbarui nama dan email (bukan kata sandi), serta edit/hapus komentar (`PATCH` / `DELETE /api/comments/<id>`) hanya diizinkan untuk pemilik komentar.
* **Alasan:** Mencegah kebocoran kredensial, menjaga batas hak akses pengguna, dan melindungi data milik pengguna lain.
* **Contoh:** Jika pengguna B mencoba memanggil `PATCH /api/comments/<id>` milik pengguna A, layanan menolak permintaan tersebut dengan respons error `403`.

## 4. Pengurutan FLOAT, Validasi Posisi Kartu, dan Analitik Teragregasi
* **Aturan:** Penyusunan ulang kolom (`PATCH /api/boards/<id>/columns/reorder`) memakai urutan `FLOAT`, pemindahan kartu (`PATCH /api/cards/<id>/position`) memvalidasi `column_id` (UUID) dan `order` (`float` positif) via `CardPositionSchema`, serta `GET /api/boards/<id>/analytics` menghitung total kartu per kolom, kartu selesai minggu ini, dan aktivitas anggota melalui agregasi SQLAlchemy di lapisan layanan.
* **Alasan:** Urutan `FLOAT` mendukung penyisipan urutan di antara item secara fleksibel, validasi ketat mencegah data posisi korup, dan agregasi SQLAlchemy menghitung metrik langsung di database.
* **Contoh:** `GET /api/boards/<id>/analytics` menjalankan kueri agregasi SQLAlchemy di `service.py` untuk mengembalikan jumlah kartu per kolom, kartu selesai minggu ini, dan aktivitas anggota.
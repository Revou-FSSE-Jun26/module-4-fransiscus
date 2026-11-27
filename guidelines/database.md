# Pedoman Database — RevoTask (PostgreSQL & SQLAlchemy)

## 1. Kunci Utama UUID, Timestamp, dan Soft Delete pada Model `Card`
* **Aturan:** Model `Card` menggunakan UUID sebagai *primary key*, menyertakan kolom `created_at`, `updated_at`, dan `deleted_at`, serta menyimpan posisi urutan pada kolom `db.Column(db.Float)`.
* **Alasan:** UUID mencegah prediksi ID berurutan antar-sumber daya, *timestamp* mencatat jejak pembuatan dan pembaruan, `deleted_at` menjaga histori lewat *soft delete*, dan tipe `Float` memungkinkan penyisipan urutan kartu di antara dua posisi tanpa menulis ulang seluruh urutan kolom.
* **Contoh:** Record kartu pada tabel `cards` memiliki `id` bertipe UUID, `order` bernilai `db.Float` (misalnya `1000.0` lalu `500.0` saat disisipkan di atasnya), `created_at` dan `updated_at` terisi otomatis, serta `deleted_at` bernilai `None` selama aktif.

## 2. Manajemen Skema Wajib Melalui Migrasi (`flask db upgrade`)
* **Aturan:** Seluruh perubahan definisi model SQLAlchemy harus dikelola melalui skrip migrasi Flask-Migrate (`flask db migrate` dan `flask db upgrade`), bukan membuat tabel secara manual di lingkungan produksi.
* **Alasan:** Menjamin skema tabel, tipe data kolom, dan relasi antar-entitas pada PostgreSQL lokal maupun produksi selalu konsisten dan dapat dilacak.
* **Contoh:** Sebelum menjalankan aplikasi Flask di Railway atau secara lokal, jalankan `flask db upgrade` agar seluruh tabel (`users`, `boards`, `columns`, `cards`, `comments`, `notifications`) tercipta sesuai versi migrasi terbaru.

## 3. Konfigurasi Koneksi Aman & Kueri Agregasi SQLAlchemy
* **Aturan:** URL koneksi PostgreSQL dan pengaturan SSL dibaca dari variabel lingkungan (`DATABASE_URL` di `.env`) tanpa pernah disimpan dalam kode sumber, dan kueri pelaporan papan menghitung metrik menggunakan fungsi agregasi SQLAlchemy (`func.count`, filter rentang waktu, dan `group_by`).
* **Alasan:** Melindungi kredensial database agar tidak bocor ke repositori Git serta menjaga perhitungan analitik tetap efisien dan akurat di tingkat database.
* **Contoh:** Layanan `get_board_analytics` menggunakan `func.count(Card.id)` dan `group_by` pada SQLAlchemy untuk mengembalikan jumlah kartu per kolom, kartu yang selesai dalam 7 hari terakhir, dan distribusi tugas per anggota.
# Changelog Penyempurnaan AI — RevoTask

## Entri 1: Penambahan Field Urutan Float & Soft Delete pada Model `Card`
* **Sebelum:** Output awal AI mendefinisikan `order` sebagai `Integer` dan menghapus baris kartu secara permanen tanpa `deleted_at`.
* **Sesudah:** Prompt diperjelas agar `Card` menggunakan `db.Column(db.Float)` untuk urutan dan menyertakan kolom `deleted_at` beserta `created_at` dan `updated_at`.

## Entri 2: Ketatnya Validasi `PATCH /api/cards/<id>/position`
* **Sebelum:** Endpoint posisi kartu menerima nilai `order` negatif atau nol dan tidak memvalidasi format UUID pada `column_id`.
* **Sesudah:** Prompt mengarahkan penggunaan `CardPositionSchema` untuk mewajibkan `column_id` bertipe UUID valid dan `order` berupa `float` positif.

## Entri 3: Pembatasan Kepemilikan pada Edit & Hapus Komentar
* **Sebelum:** Endpoint komentar hanya memeriksa token JWT valid tanpa mengecek apakah pengguna saat ini adalah penulis komentar.
* **Sesudah:** Prompt menambahkan aturan otorisasi kepemilikan di `service.py` sehingga non-pemilik ditolak dengan status `403`.

## Entri 4: Pemisahan URL Dasar API untuk Server vs Client Component
* **Sebelum:** `lib/apiClient.ts` hanya membaca `NEXT_PUBLIC_API_BASE_URL`, sehingga fetch di Server Component berisiko gagal saat *SSR*.
* **Sesudah:** Prompt memperbarui `lib/apiClient.ts` agar menggunakan `API_BASE_URL` di Server Component dan `NEXT_PUBLIC_API_BASE_URL` di Client Component.

## Entri 5: Rollback Drag-and-Drop & Penghapusan `waitForTimeout` pada Playwright
* **Sebelum:** `useDragAndDrop.ts` tidak mengembalikan posisi kartu saat API gagal, dan skrip awal Playwright memakai `waitForTimeout`.
* **Sesudah:** Prompt menetapkan *rollback* status React saat error API pada `useDragAndDrop.ts` serta sinkronisasi tunggu kondisi/respons yang deterministik di Playwright tanpa `waitForTimeout`.
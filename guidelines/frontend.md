# Pedoman Frontend — RevoTask

## 1. Pemisahan Server Component dan Client Component
* **Aturan:** Halaman `/` (daftar papan dari `GET /api/boards`) dan `/boards/[id]` (tata letak Kanban kolom dan kartu) menggunakan Server Component untuk pengambilan data awal, sedangkan interaksi browser seperti `/register`, `/login`, `/my-tasks`, `/profile`, *drag-and-drop*, modal detail kartu, komentar, dan notifikasi berada pada Client Component.
* **Alasan:** Mempercepat rendering awal halaman dan memisahkan pembacaan URL dasar API antara sisi server (`API_BASE_URL`) dan sisi klien (`NEXT_PUBLIC_API_BASE_URL`).
* **Contoh:** Halaman `/boards/[id]` memuat data awal papan, kolom, dan kartu di server, lalu meneruskannya ke papan interaktif klien yang memakai `hooks/useDragAndDrop.ts` dan `CardDetailModal.tsx`.

## 2. Penggunaan Komponen Bersama (`components/shared/`)
* **Aturan:** Gunakan `BaseButton` (varian primer, sekunder, destruktif), `BaseBadge`, dan `BaseModal` di seluruh aplikasi—termasuk halaman seperti `/my-tasks`, `/profile`, serta `CardDetailModal.tsx`—alih-alih membuat tombol atau modal sekali pakai.
* **Alasan:** Menjaga konsistensi desain, aksesibilitas, dan kemudahan pemeliharaan komponen UI di seluruh RevoTask.
* **Contoh:** `CardDetailModal.tsx` membungkus dialog menggunakan `BaseModal`, merender `CommentList.tsx` di dalamnya, dan memakai `BaseButton` untuk aksi kirim komentar.

## 3. Klien API Terpusat, Rollback Optimistik, dan Penanganan Error
* **Aturan:** Semua request memakai `lib/apiClient.ts` yang menyertakan `Authorization: Bearer <token>` bila tersedia dan melempar `ApiError` (`lib/errors.ts`) dengan `statusCode` serta `message` saat respons non-2xx; error dipetakan lewat `hooks/useErrorHandler.ts` ke `lib/toast.ts` (`toast.success()`, `toast.error()`, `toast.loading()`). Pada `hooks/useDragAndDrop.ts`, pembaruan optimistik saat memanggil `PATCH /api/cards/<id>/position` wajib di-*rollback* ke posisi semula jika API gagal.
* **Alasan:** Menjamin konsistensi penanganan kesalahan, umpan balik visual yang jelas, dan keutuhan posisi kartu Kanban saat terjadi kegagalan jaringan atau API.
* **Contoh:** Jika `PATCH /api/cards/<id>/position` gagal memindahkan kartu ke kolom target, `useDragAndDrop.ts` mengembalikan kartu ke kolom dan urutan semula lalu memicu pesan error via `useErrorHandler.ts`.

## 4. Polling Notifikasi dan Responsivitas Desktop & Seluler
* **Aturan:** `hooks/useNotifications.ts` melakukan *polling* `GET /api/notifications` setiap 30 detik untuk memperbarui jumlah belum dibaca pada `NotificationBell.tsx`, dan seluruh tampilan harus bebas terpotong atau tumpang tindih pada layar desktop maupun seluler.
* **Alasan:** Pengguna memerlukan pembaruan notifikasi yang berkala dan antarmuka yang tetap nyaman diakses dari perangkat seluler maupun desktop.
* **Contoh:** `NotificationBell.tsx` menampilkan badge jumlah notifikasi yang belum dibaca di header, dan kolom Kanban tetap dapat diakses dengan rapi pada lebar layar seluler di DevTools.
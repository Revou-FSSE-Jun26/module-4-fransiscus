# Desain Teknis — RevoTask

## Pemetaan Persyaratan ke Rute Backend & Halaman Frontend
* **REQ-1 (Auth & Profil):**
  * Backend: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/users/me`, `PATCH /api/users/me` (`app/blueprints/auth/`, `app/blueprints/users/`).
  * Frontend: `/register`, `/login`, `/profile`, `AuthContext`.
* **REQ-2 (Boards & Columns):**
  * Backend: `POST /api/boards`, `GET /api/boards`, `GET /api/boards/<id>`, `PATCH /api/boards/<id>`, `DELETE /api/boards/<id>`, `POST /api/boards/<id>/columns`, `PATCH /api/columns/<id>`, `DELETE /api/columns/<id>`, `PATCH /api/boards/<id>/columns/reorder` (`app/blueprints/boards/`, `app/blueprints/columns/`).
  * Frontend: `/` (Server Component), `/boards/[id]` (Server Component + Kanban interaktif).
* **REQ-3 (Cards & Drag-and-Drop):**
  * Backend: `POST /api/columns/<id>/cards`, `PATCH /api/cards/<id>`, `DELETE /api/cards/<id>`, `PATCH /api/cards/<id>/position` (`app/blueprints/cards/`).
  * Frontend: `/boards/[id]`, `/my-tasks` (`GET /api/cards?assignee=me`), `hooks/useDragAndDrop.ts`.
* **REQ-4 (Comments):**
  * Backend: `POST /api/cards/<id>/comments`, `PATCH /api/comments/<id>`, `DELETE /api/comments/<id>`, `GET /api/cards/<id>/comments` (`app/blueprints/comments/`).
  * Frontend: `CardDetailModal.tsx`, `CommentList.tsx`, `BaseModal.tsx`.
* **REQ-5 (Notifications & Analytics):**
  * Backend: `GET /api/notifications`, `PATCH /api/notifications/<id>/read`, `GET /api/boards/<id>/analytics` (`app/blueprints/notifications/`, `app/blueprints/analytics/`).
  * Frontend: `hooks/useNotifications.ts`, `NotificationBell.tsx`, `hooks/useErrorHandler.ts`, `lib/apiClient.ts`, `lib/errors.ts`, `lib/toast.ts`.

## Model Data Inti (`Card`)
* Kolom utama model `Card` pada SQLAlchemy:
  * `id`: UUID (primary key)
  * `column_id`: Foreign key ke `columns.id`
  * `order`: `db.Column(db.Float, nullable=False)` untuk pengurutan posisi kartu
  * `created_at`: Timestamp pembuatan
  * `updated_at`: Timestamp pembaruan terakhir
  * `deleted_at`: Timestamp *soft delete* (nullable)

## Validasi & Format Respons API
* `CardPositionSchema` memvalidasi `column_id` (UUID valid) dan `order` (`float` positif).
* Format respons sukses: `{ "data": ... }`; format respons error: `{ "error": "..." }`.
* `lib/apiClient.ts` memakai `NEXT_PUBLIC_API_BASE_URL` pada Client Component dan `API_BASE_URL` pada Server Component, menyertakan `Authorization: Bearer <token>` bila ada, serta melemparkan `ApiError` (`statusCode`, `message`) saat respons non-2xx.
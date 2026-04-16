# Repo 3 - Dashboard Superadmin

Repo ini fokus untuk **Dashboard Superadmin** dengan arsitektur:

- `backend`: Laravel 12 API untuk login superadmin, agregasi statistik Repo 1 + Repo 2, dan forwarding create admin.
- `frontend`: React + Tailwind dashboard superadmin (login, statistik gabungan, create admin pemasaran/internal).

## Struktur

```text
repo-superadmin/
├── backend/   # Laravel API (aggregator)
└── frontend/  # React + Tailwind UI
```

## Cara Paling Cepat Menjalankan (FE + BE Bersamaan)

Di root project:

```bash
npm install
npm run dev
```

Akses:

- Frontend: `http://127.0.0.1:5173/login`
- Backend: `http://127.0.0.1:8000`

## Fitur Utama

- Login khusus superadmin (`/api/auth/login`)
- Dashboard statistik gabungan (`/api/dashboard/stats`)
- Create admin pemasaran via Repo 1 (`/api/admins/marketing`)
- Create admin internal via Repo 2 (`/api/admins/internal`)
- Seeder akun superadmin untuk development

## Setup Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
```

Default akun superadmin (seed):

- Email: `superadmin@repo3.test`
- Password: `password123`

### Environment penting backend

Set di `backend/.env`:

```env
FRONTEND_URL=http://localhost:5173

MARKETING_API_BASE_URL=http://127.0.0.1:8001
MARKETING_API_TOKEN=
MARKETING_STATS_ENDPOINT=/api/superadmin/stats
MARKETING_CREATE_ADMIN_ENDPOINT=/api/superadmin/admins

INTERNAL_API_BASE_URL=http://127.0.0.1:8002
INTERNAL_API_TOKEN=
INTERNAL_STATS_ENDPOINT=/api/superadmin/stats
INTERNAL_CREATE_ADMIN_ENDPOINT=/api/superadmin/admins
```

## Setup Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## Jalankan Backend + Frontend Sekaligus (Windows)

Dari root project:

```powershell
.\start-dev.ps1
```

URL:

- Frontend: `http://127.0.0.1:5173`
- Backend: `http://127.0.0.1:8000`

Stop semua proses dev:

```powershell
.\stop-dev.ps1
```

## Endpoint Repo 3

- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/dashboard/stats`
- `POST /api/admins/marketing`
- `POST /api/admins/internal`

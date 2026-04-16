# Frontend Superadmin (Standalone)

Frontend ini sudah dipisah dari backend aggregator lokal dan langsung terhubung ke **2 backend**:

- Backend Marketing
- Backend Internal

## Environment

Gunakan file `.env` berikut:

```env
VITE_MARKETING_API_BASE_URL=http://127.0.0.1:8000/api
VITE_INTERNAL_API_BASE_URL=http://127.0.0.1:8002/api
VITE_ENABLE_INTERNAL_BACKEND=false
VITE_API_TIMEOUT_MS=10000
```

## Fitur yang Memanggil 2 Backend Sekaligus

- Login superadmin
- Dashboard statistik
- Ganti password

Saat `VITE_ENABLE_INTERNAL_BACKEND=false`, request backend internal tidak dipanggil (mode marketing-only).

## Menjalankan Project

```bash
npm install
npm run dev
```

## Build Production

```bash
npm run build
```

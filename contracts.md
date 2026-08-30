# Maritime Ops – API Contracts & Integration Plan

## Goal
Replace mock (browser-only) auth & records with real JWT auth + MongoDB persistence.

## Auth (JWT, bcrypt)
- POST `/api/auth/register` { name, email, password } -> { token, user } (also seeds demo records for the new user)
- POST `/api/auth/login` { email, password } -> { token, user }
- GET  `/api/auth/me` (Bearer) -> { user }

user = { id, name, email, initials }

## Records (Bearer required, scoped per user)
Each module has different fields; records store flexible fields as flat dict.
- GET    `/api/records` -> { [moduleId]: [ {id, ...fields}, ... ] }  (all modules for current user)
- POST   `/api/records/{moduleId}` { ...fields } -> { id, ...fields }
- PUT    `/api/records/{moduleId}/{id}` { ...fields } -> { id, ...fields }
- DELETE `/api/records/{moduleId}/{id}` -> { ok: true }
- POST   `/api/records/reset` -> re-seeds demo data for current user, returns full map

moduleIds: bpjs-tk, bpjs-kes, follow-up-crew, crew-leave, crew-ppe

## Mongo Collections
- users: { id, name, email(unique), password_hash, created_at }
- records: { id, user_id, module_id, fields(dict), created_at, updated_at }

## Frontend changes
- `src/lib/api.js`: axios instance with baseURL=`${REACT_APP_BACKEND_URL}/api`, injects Bearer token from localStorage.
- `AuthContext`: login/register/me via API; store token `maritime_ops_token`; user in state.
- `RecordsContext`: on mount (if token) GET /api/records -> data map; add/update/delete call API then update state; stats computed client-side (unchanged).
- Module column definitions stay in `mock.js` (static UI config). Only record data comes from backend.

## What stays mocked
- Nothing functional. WA button remains Click-to-Chat (wa.me) — by design (no API).
- Import CSV button remains a toast (not implemented) unless requested.

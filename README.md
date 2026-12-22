# Curabase frontend

React/Vite dashboard for the patient record management service.

Copy `.env.example` to `.env` and configure `VITE_BACKEND_URL` to the backend
origin before building. The API
must allow the exact frontend origin and credentials. Cross-site deployments
also require HTTPS and matching secure-cookie configuration on the backend.

```powershell
npm ci
npm run lint
npm run build
npm run dev
```

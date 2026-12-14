# Demo POS — Frontend

React 19 + Vite single-page app for the demo Point of Sale system. It talks to the Spring Boot API in `../pos-backend`.

**Stack:** JavaScript, shadcn/ui (Radix) + Tailwind CSS v4, React Router, axios, TanStack Query, React Hook Form + Zod.

## Run locally

1. Start the backend (see `../pos-backend/README.md`).
2. Create `.env` from the example and adjust the API URL if needed:
   ```
   cp .env.example .env        # VITE_API_BASE_URL=http://localhost:8080/api
   ```
3. Install and start:
   ```
   npm install
   npm run dev                 # http://localhost:5173
   ```
4. Log in with a demo account (`admin` / `admin123` or `cashier` / `cashier123`).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |

## Project structure

```
src/
  api/          axios client (JWT + error interceptors) and one module per resource
  components/
    ui/         shadcn-generated components (add with `npx shadcn@latest add <name>`; do not hand-edit)
    common/     reusable building blocks (PageHeader, MessagePanel, …)
    forms/      form fields bound to React Hook Form
    layout/     AppLayout, Sidebar, Topbar
  constants/    roles, navigation, TanStack Query keys
  context/      AuthProvider (session in localStorage)
  hooks/        useAuth and data hooks
  pages/        one folder per route area; page-only parts go in pages/<area>/components/
  routes/       route table and ProtectedRoute (login + role guard)
  schemas/      Zod schemas, mirroring backend validation
  utils/        formatLKR ("Rs. 1,250.00"), formatDate, auth storage
```

The full conventions are in `../docs/architecture.md` §3.

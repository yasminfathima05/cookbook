# Backend (Express + TypeScript + Prisma + Firebase)

## Environment
Copy `.env.example` to `.env` and fill in values.

## Commands
- Install: `npm install`
- Generate Prisma Client: `npm run prisma:generate`
- Migrate dev: `npm run prisma:migrate`
- Seed: `npm run seed`
- Dev server: `npm run dev`
- Build: `npm run build && npm start`
- Tests: `npm test`

## Firebase
Provide service account env vars. Role-based access uses custom claims (`role` in {admin, teacher, student}). `/api/auth/claims` lets an admin set claims.

## Role Permissions Matrix (summary)
- Admin: full access to users, courses/classes, notices, assignments, attendance, settings, logs.
- Teacher: manage attendance for own classes; create/edit notices; create assignments; view/update student details; upload syllabus; grade submissions.
- Student: view-only core records; submit assignments; cannot modify attendance/syllabus.

## API Overview
- `POST /api/auth/login` — verify Firebase token (server-side) and echo session.
- `POST /api/auth/reset` — Firebase password reset link.
- `GET /api/users` — Admin only.
- `GET /api/students` — Admin/Teacher; `GET /api/students/me` — Student self.
- `POST /api/attendance` — Admin/Teacher. `GET /api/attendance/student/:studentId` — role-aware.
- `POST /api/notices` — Admin/Teacher; `GET /api/notices` — role-aware listing.
- `POST /api/assignments` — Admin/Teacher; `POST /api/assignments/:id/submit` — Student; grade endpoint.
- `POST /api/syllabus` — Teacher/Admin; `POST /api/syllabus/:courseId/progress`; `GET /api/syllabus/:courseId`.
- `GET /api/notifications` — in-app list; mark read.
- `GET /api/emics/sync`, `POST /api/emics/webhook` — sample EMICS integration.

Secure all API calls with Firebase ID token via `Authorization: Bearer <idToken>` header.

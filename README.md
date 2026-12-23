# AI PDF Toolkit

Upload a PDF, ask questions about it, and get answers with page numbers. You can
also generate summaries, merge PDFs, and pick pages out of a PDF.

**Live demo:** https://ai-pdf-toolkit-six.vercel.app

The backend runs on a free server that sleeps when nobody uses it, so the first
request can take about a minute.

- **Frontend:** Next.js, Tailwind CSS (`frontend/`)
- **Backend:** Express, Prisma, PostgreSQL with pgvector (`backend/`)
- **AI:** Google Gemini for embeddings, answers and summaries

## Run it locally

You need Node.js 24.11 or newer (24.x), a PostgreSQL database with pgvector, and a
Gemini API key.

**Backend** (http://localhost:4000)

1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and fill it in
4. `npx prisma generate`
5. `npx prisma migrate deploy`
6. `npm run dev`

**Frontend** (http://localhost:3000)

1. `cd frontend`
2. `npm install`
3. `npm run dev`

If the backend is not on port 4000, set `NEXT_PUBLIC_API_URL` in
`frontend/.env.local`.

## Checks

| Where | Command | What it does |
| --- | --- | --- |
| `backend` | `npm test` | Unit tests, no database or API key needed |
| `backend` | `node tools-test.js` | Merge and split against a running backend. Adds a test user to the database |
| `frontend` | `npm run lint` | Lint |
| `frontend` | `npm run build` | Production build |

## Deploy

- **Backend:** build with `npm install && npx prisma generate`, start with
  `npm start`. Set the variables from `.env.example`, with `FRONTEND_URL` set to the
  address of the frontend. Run `npx prisma migrate deploy` when there are new
  migrations.
- **Frontend:** set `NEXT_PUBLIC_API_URL` to the address of the backend before
  building.

## Limits

- 5 MB per PDF, and 5 stored documents per user
- Merge takes 2 to 5 files. Merged and split files are not stored
- Scanned PDFs without text can be previewed, but not searched or summarised

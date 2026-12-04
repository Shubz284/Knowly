# Knowly — Chat with your PDFs

Knowly is a full-stack RAG (Retrieval-Augmented Generation) web application that lets authenticated users upload PDF documents and ask questions answered strictly from their own files with page-level source citations.

---

## Architecture

```
Browser (Next.js App Router, port 3000)
  ├── Clerk Auth (Sign-Up / Session JWT)
  ├── Documents Panel (XMLHttpRequest upload progress, status polling, delete)
  └── Chat Panel (SSE word-by-word streaming + "filename · p. N" citations)
          │
          │  Authorization: Bearer <Clerk JWT>
          ▼
Express API (server/index.js, port 8000)
  ├── Clerk RS256 JWKS verification + rate limiting + CORS
  ├── POST /upload/pdf        → Multer (25 MB / PDF-only) → BullMQ queue
  ├── GET  /documents         → Lists authenticated user's indexed PDFs
  ├── GET  /documents/:id/status → BullMQ job state (processing → ready/failed)
  ├── DELETE /documents/:filename → Removes Qdrant points + file on disk
  └── GET  /chat              → Qdrant user-filtered retrieval + Gemini SSE stream
          │
          ├──► Valkey / Redis (:6379) ──► BullMQ Worker (server/worker.js)
          │                                  └── PDFLoader → TextSplitter (1000/200)
          │                                  └── Batched Gemini Embeddings (gemini-embedding-001)
          └──► Qdrant Vector DB (:6333, collection: pdf-docs, persisted in ./qdrant_data)
```

---

## Local Setup

### 1. Prerequisites
* **Node.js** 20+
* **Docker Desktop** (for Valkey & Qdrant)
* **Clerk** account (for publishable/secret keys & issuer URL)
* **Google AI Studio** API key (`GOOGLE_API_KEY`)

### 2. Environment Variables
Copy the provided templates and fill in your credentials:

* **Backend (`server/.env`)** — see [server/.env.example](server/.env.example):
  ```env
  GOOGLE_API_KEY=your_google_gemini_api_key
  QDRANT_URL=http://localhost:6333
  REDIS_HOST=localhost
  REDIS_PORT=6379
  FRONTEND_URL=http://localhost:3000
  CLERK_ISSUER_URL=https://your-clerk-domain.clerk.accounts.dev
  PORT=8000
  ```

* **Frontend (`client/.env`)** — see [client/.env.example](client/.env.example):
  ```env
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
  CLERK_SECRET_KEY=sk_test_...
  NEXT_PUBLIC_API_URL=http://localhost:8000
  ```

### 3. Start Databases (Valkey + Qdrant)
```powershell
docker compose up -d
```

### 4. Install & Run Backend + Worker
```powershell
cd server
npm install

# Terminal 1: API Server
npm run dev

# Terminal 2: BullMQ Ingestion Worker
npm run dev:worker
```

### 5. Install & Run Frontend
```powershell
cd client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Running Tests

### Backend Unit Tests (Chunking & Retrieval Filters)
```powershell
cd server
npm test
```

### Frontend Lint & Production Build
```powershell
cd client
npm run lint
npm run build
```

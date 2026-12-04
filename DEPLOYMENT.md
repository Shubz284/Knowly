# Knowly — End-to-End Production Deployment Guide

This guide walks through deploying **Knowly** end-to-end:
* **Frontend (`client/`):** Next.js 16 (App Router) → **Vercel**
* **Backend API (`server/index.js`) & Worker (`server/worker.js`):** Node.js (Express + BullMQ) → **Railway** (or Render)
* **Queue Broker:** Redis / Valkey → **Upstash Redis** (or Railway Redis)
* **Vector Database:** Qdrant (`pdf-docs` collection) → **Qdrant Cloud**
* **Auth & AI:** **Clerk** (Production) + **Google Gemini** (`GOOGLE_API_KEY`)

---

## 1. Code Adjustments Required Before Deploying

Your local setup uses `localhost` services without auth keys for Redis/Qdrant and stores uploaded PDFs on the local disk. Before deploying to the cloud, make these **4 small updates** in `server/`:

### A. Add `QDRANT_API_KEY` Support (`server/lib/vector.js`)
Qdrant Cloud requires an API key on both LangChain and REST calls:
1. Pass `apiKey: process.env.QDRANT_API_KEY` inside `qdrantConfig`.
2. Add `"api-key": process.env.QDRANT_API_KEY` to the `headers` of `deleteDocumentVectors` and `listUserDocuments` `fetch()` calls (when `process.env.QDRANT_API_KEY` is set).

### B. Support `REDIS_URL` with TLS (`server/index.js` & `server/worker.js`)
Managed Redis providers (Upstash, Railway) give you a single `rediss://...` connection string with a password and TLS instead of `localhost:6379`.
* Update BullMQ's `connection` in both `server/index.js` and `server/worker.js` to accept `process.env.REDIS_URL` (using `ioredis` or `{ url: process.env.REDIS_URL }`).

### C. Handle `uploads/` Between `index.js` and `worker.js`
In local dev, `index.js` saves PDFs to `server/uploads/` and `worker.js` reads `data.path` from the same folder.
* **Important:** If you deploy `index.js` and `worker.js` as **two separate containers without a shared disk**, `worker.js` will fail with `ENOENT: no such file or directory`.
* **Simplest production options:**
  1. **Single container / shared Railway Volume:** Mount a persistent volume at `/app/uploads` shared by both processes, or start both `node index.js` and `node worker.js` in the same service for v1.
  2. **Clean up disk after indexing:** Have `worker.js` delete the temporary PDF from `uploads/` once `addChunks()` succeeds so disk usage never grows endlessly. *(Note: Qdrant already stores all chunk text and metadata.)*
  3. **Object Storage (Scale option):** Upload to Cloudflare R2 / AWS S3 from `index.js` and download in `worker.js`.

### D. Ensure `uploads/` Directory Exists on Startup (`server/index.js`)
Fresh cloud containers won't have `server/uploads/` created. Add:
```js
import fsSync from "fs";
fsSync.mkdirSync(UPLOADS_DIR, { recursive: true });
```

---

## 2. Step-by-Step Deployment

### Step 1: Provision Qdrant Cloud (Vector DB)
1. Sign in to [cloud.qdrant.io](https://cloud.qdrant.io/) and create a **Free 1 GB Cluster**.
2. Copy your **Cluster URL** (e.g. `https://xxxx.us-east4-0.gcp.cloud.qdrant.io:6333`) and **API Key**.
3. Save these as `QDRANT_URL` and `QDRANT_API_KEY`.

### Step 2: Provision Managed Redis (BullMQ Queue)
1. **Option A — Railway Redis:** Add a Redis service inside your Railway project and copy `REDIS_URL`.
2. **Option B — Upstash Redis:** Create a database at [upstash.com](https://upstash.com/) and copy the `rediss://default:...@...upstash.io:6379` URL.
   * *Note for Upstash:* BullMQ requires `maxRetriesPerRequest: null` on the `ioredis` connection and `enableReadyCheck: false`.

### Step 3: Set Up Clerk for Production
1. In the [Clerk Dashboard](https://dashboard.clerk.com/), switch from **Development** to **Production** (or create a production instance).
2. Configure your production domain (e.g. `https://knowly.vercel.app` or your custom domain).
3. Copy:
   * `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_live_...`)
   * `CLERK_SECRET_KEY` (`sk_live_...`)
   * **Issuer URL** (`CLERK_ISSUER_URL`): Found under **Configure → API Keys → Issuer** (e.g. `https://clerk.yourdomain.com`). This **must** match the frontend Clerk instance, or `server/middleware/auth.js` will reject all requests with `401`.

### Step 4: Upgrade Google Gemini API Key (Recommended)
1. In [Google AI Studio](https://aistudio.google.com/), enable **Pay-as-you-go (Tier 1)** billing on your project.
2. **Why:** The free tier is capped at **1,000 embedding requests/day** and ~100/min, which causes large PDFs to take minutes or fail with `429 RESOURCE_EXHAUSTED`. Tier 1 raises this limit dramatically (indexing a 100-page PDF costs < \$0.01).

### Step 5: Deploy Backend (`server/`) to Railway (or Render)
> **Why not Vercel for `server/`?** Vercel Serverless Functions have strict execution timeouts and do not run persistent BullMQ background workers (`worker.js`).

1. Create a new project on [railway.app](https://railway.app/) connected to your GitHub repo.
2. Set **Root Directory** to `server`.
3. Add a **Persistent Volume** mounted at `/app/uploads` (or run both API + worker in one service using a start script `"start:all": "node index.js & node worker.js"`).
4. Set environment variables in Railway:
   ```env
   PORT=8000
   GOOGLE_API_KEY=your_gemini_key
   QDRANT_URL=https://your-cluster.qdrant.io:6333
   QDRANT_API_KEY=your_qdrant_api_key
   REDIS_URL=rediss://...
   FRONTEND_URL=https://your-app.vercel.app
   CLERK_ISSUER_URL=https://your-clerk-issuer-url
   ```
5. Deploy and copy the generated public backend URL (e.g. `https://knowly-api.up.railway.app`).
6. Verify health check: open `https://knowly-api.up.railway.app/` → should return `{"status":"All good"}`.

### Step 6: Deploy Frontend (`client/`) to Vercel
1. Import your GitHub repo on [vercel.com](https://vercel.com/).
2. Set **Root Directory** to `client`.
3. Add environment variables in Vercel:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
   CLERK_SECRET_KEY=sk_live_...
   NEXT_PUBLIC_API_URL=https://knowly-api.up.railway.app
   ```
4. Deploy and copy your Vercel URL (e.g. `https://knowly.vercel.app`).

### Step 7: Sync CORS Origin
1. Go back to Railway and update `FRONTEND_URL` to your exact Vercel URL (`https://knowly.vercel.app`, **no trailing slash**).
2. Redeploy / restart the backend service so CORS allows requests from Vercel.

---

## 3. Difficulties & Gotchas You May Face (and How to Fix Them)

| Difficulty | Why It Happens | How to Fix It |
| :--- | :--- | :--- |
| **`401 Invalid or expired session` on all API calls** | `CLERK_ISSUER_URL` on the backend still points to the `pk_test_` dev domain while the frontend uses `pk_live_`, or vice versa. | Ensure `CLERK_ISSUER_URL` in `server` matches the exact `iss` claim from your frontend Clerk instance. |
| **CORS errors in browser console** | `FRONTEND_URL` has a trailing slash (`https://app.vercel.app/`) or uses `http://` instead of `https://`, or you're testing a Vercel preview URL (`https://app-git-main.vercel.app`). | Set `FRONTEND_URL` to the exact origin without a trailing slash. For preview URLs, allow an array/comma-separated list of origins in `cors()`. |
| **`ENOENT` in `worker.js` on upload** | `index.js` and `worker.js` are running in separate containers without a shared filesystem. | Run them in the same container with a shared `/app/uploads` volume, or switch to S3 / Cloudflare R2 for PDF storage. |
| **SSE chat doesn't stream word-by-word (arrives all at once)** | A reverse proxy (Nginx, Cloudflare, or some PaaS proxies) is buffering HTTP responses. | Ensure `X-Accel-Buffering: no` is set on the `/chat` SSE response headers alongside `Content-Type: text/event-stream`. |
| **`422 dense vector must not be empty` during PDF indexing** | Gemini Free Tier hit its 1,000/day or 100/min quota and `@langchain/google-genai` returned `[]` instead of throwing. | Enable Tier 1 billing on `GOOGLE_API_KEY` or reduce `BATCH_SIZE` in `server/lib/vector.js`. |
| **Qdrant dimension mismatch error** | Switching embedding models (e.g. `gemini-embedding-001` 3072-dim vs another model) against an existing `pdf-docs` collection. | Delete and recreate the `pdf-docs` collection in Qdrant whenever you change the embedding model. |
| **Upstash Redis `MaxRetriesPerRequestError` / `ECONNRESET`** | BullMQ needs `maxRetriesPerRequest: null` for blocking commands (`BZPOPMIN`), and Upstash drops idle connections without TLS/keepalive. | Pass `{ maxRetriesPerRequest: null, enableReadyCheck: false, tls: {} }` when constructing the `ioredis` / BullMQ connection. |
| **In-memory rate limiter resets / doesn't share across replicas** | `createRateLimiter` in `server/middleware/auth.js` uses a JS `Map` in process memory. | Fine for a single backend instance; if scaling to multiple replicas, swap it for a Redis-backed rate limiter. |

---

## 4. Production Smoke Test Checklist

After deploying both `client` and `server`:
1. Open your Vercel URL → verify the **Knowly** signed-out screen loads with your favicon and `SignUp` card.
2. Sign up / sign in → confirm Clerk redirects cleanly to the workspace.
3. Open DevTools Network tab and upload a small PDF (< 5 MB):
   * `POST /upload/pdf` returns `200` with `{ message: "uploaded", jobId }`.
   * `GET /documents/:id/status` transitions from `Processing` → `Ready` (green dot).
4. Refresh the page (`F5`) → confirm the uploaded PDF persists in the **Documents** list via `GET /documents`.
5. Ask a question → verify the answer streams word-by-word via SSE and displays `filename · p. N` chips below.
6. Delete the PDF → confirm it disappears from the UI and is no longer returned in chat answers.

import "dotenv/config";
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

export const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001",
  maxRetries: 3,
});

const QDRANT_URL = (process.env.QDRANT_URL || "http://localhost:6333").replace(/\/$/, "");
const COLLECTION_NAME = "pdf-docs";

const qdrantConfig = {
  url: QDRANT_URL,
  collectionName: COLLECTION_NAME,
};

const BATCH_SIZE = 20;
const BATCH_DELAY_MS = 1000;
const RATE_LIMIT_WAIT_MS = 15000;
const MAX_RATE_LIMIT_RETRIES = 1;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function embedBatchWithRetry(texts) {
  for (let attempt = 0; attempt <= MAX_RATE_LIMIT_RETRIES; attempt++) {
    const vectors = await embeddings.embedDocuments(texts);
    const allValid =
      Array.isArray(vectors) &&
      vectors.length === texts.length &&
      vectors.every((v) => Array.isArray(v) && v.length > 0);

    if (allValid) {
      return vectors;
    }

    if (attempt === MAX_RATE_LIMIT_RETRIES) {
      throw new Error("Gemini embedding quota exceeded. Check your API key limits or try again later.");
    }

    const waitMs = RATE_LIMIT_WAIT_MS * (attempt + 1);
    console.warn(`Empty embeddings received (rate limit), retrying in ${waitMs / 1000}s...`);
    await sleep(waitMs);
  }
}

// used by the worker: embed chunks in batches and store them
export async function addChunks(chunks) {
  let store = null;

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    const vectors = await embedBatchWithRetry(batch.map((c) => c.pageContent));

    if (!store) {
      store = await QdrantVectorStore.fromExistingCollection(
        embeddings,
        qdrantConfig
      ).catch(() => null);
    }

    if (!store) {
      store = await QdrantVectorStore.fromDocuments(
        batch,
        embeddings,
        qdrantConfig
      );
    } else {
      await store.addVectors(vectors, batch);
    }

    if (i + BATCH_SIZE < chunks.length) {
      await sleep(BATCH_DELAY_MS);
    }
  }
}

// used by the server: connect to what's already stored
export function getVectorStore() {
  return QdrantVectorStore.fromExistingCollection(embeddings, qdrantConfig);
}

// delete all chunks belonging to a user's document
export async function deleteDocumentVectors(userId, filename) {
  const res = await fetch(
    `${QDRANT_URL}/collections/${COLLECTION_NAME}/points/delete?wait=true`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        filter: {
          must: [
            { key: "metadata.userId", match: { value: userId } },
            { key: "metadata.source", match: { value: filename } },
          ],
        },
      }),
    }
  );

  if (res.status === 404) {
    return;
  }
  if (!res.ok) {
    throw new Error(`Qdrant delete failed (${res.status})`);
  }
}

// list unique document filenames for a given user
export async function listUserDocuments(userId) {
  const res = await fetch(
    `${QDRANT_URL}/collections/${COLLECTION_NAME}/points/scroll`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        filter: {
          must: [{ key: "metadata.userId", match: { value: userId } }],
        },
        limit: 1000,
        with_payload: ["metadata.source"],
        with_vector: false,
      }),
    }
  );

  if (res.status === 404) {
    return [];
  }
  if (!res.ok) {
    throw new Error(`Qdrant scroll failed (${res.status})`);
  }

  const data = await res.json();
  const points = data?.result?.points || [];
  const uniqueSources = new Set();

  for (const point of points) {
    const source = point?.payload?.metadata?.source;
    if (typeof source === "string" && source.length > 0) {
      uniqueSources.add(source);
    }
  }

  return Array.from(uniqueSources).map((filename) => ({ filename }));
}

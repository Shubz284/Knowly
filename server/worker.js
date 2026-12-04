import "dotenv/config";
import fs from "fs/promises";
import { Worker } from "bullmq";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { addChunks, deleteDocumentVectors } from "./lib/vector.js";
import { filterAndFormatChunks } from "./lib/rag.js";

const REDIS_HOST = process.env.REDIS_HOST || "localhost";
const REDIS_PORT = Number(process.env.REDIS_PORT || 6379);

const worker = new Worker(
  "file-upload-queue",
  async (job) => {
    const data =
      typeof job.data === "string" ? JSON.parse(job.data) : job.data;

    if (!data?.path || !data?.filename || !data?.userId) {
      throw new Error("Invalid job payload: missing path, filename, or userId");
    }

    console.log(`Processing job ${job.id} for user ${data.userId}: ${data.filename}`);

    // If the user deleted the file before this job ran/retried, skip cleanly
    try {
      await fs.access(data.path);
    } catch {
      console.log(`Skipping job ${job.id}: file was deleted (${data.filename})`);
      return;
    }

    // Remove previous chunks for this user's file to avoid duplicates on re-upload
    await deleteDocumentVectors(data.userId, data.filename);

    const loader = new PDFLoader(data.path);
    const docs = await loader.load();

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 2000,
      chunkOverlap: 200,
    });
    const chunks = await splitter.splitDocuments(docs);
    
    console.log(`${docs.length} pages -> ${chunks.length} chunks`);

    const cleanChunks = filterAndFormatChunks(chunks, {
      userId: data.userId,
      filename: data.filename,
    });

    if (cleanChunks.length === 0) {
      throw new Error("No extractable text found in PDF");
    }

    await addChunks(cleanChunks);
  },
  {
    concurrency: 2,
    lockDuration: 300000,
    connection: {
      host: REDIS_HOST,
      port: REDIS_PORT,
    },
  }
);

worker.on("ready", () => console.log("Worker is ready and waiting for jobs"));
worker.on("error", (err) => console.error("Worker error:", err.message));
worker.on("completed", (job) => console.log(`Job ${job.id} done`));
worker.on("failed", (job, err) =>
  console.error(`Job ${job?.id} failed:`, err.message)
);

import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { Queue } from "bullmq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import {
  deleteDocumentVectors,
  getVectorStore,
  listUserDocuments,
} from "./lib/vector.js";
import { buildRetrievalFilter } from "./lib/rag.js";
import { createRateLimiter, requireAuth } from "./middleware/auth.js";

const REDIS_HOST = process.env.REDIS_HOST || "localhost";
const REDIS_PORT = Number(process.env.REDIS_PORT || 6379);
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
const PORT = Number(process.env.PORT || 8000);
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const UPLOADS_DIR = path.resolve("uploads");

const queue = new Queue("file-upload-queue", {
  connection: {
    host: REDIS_HOST,
    port: REDIS_PORT,
    enableOfflineQueue: false,
  },
});

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  maxRetries: 0,
});

const app = express();

app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

const apiRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 60,
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    crypto.randomBytes(16, function (err) {
      if (err) return cb(err);
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, `${uniqueSuffix}-${file.originalname}`);
    });
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return cb(new Error("INVALID_FILE_TYPE"));
    }
    cb(null, true);
  },
});

app.get("/", (req, res) => {
  return res.json({ status: "All good" });
});

app.post(
  "/upload/pdf",
  requireAuth,
  apiRateLimiter,
  (req, res, next) => {
    upload.single("pdf")(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
          return res
            .status(413)
            .json({ error: "File exceeds the 25 MB maximum upload size." });
        }
        if (err.message === "INVALID_FILE_TYPE") {
          return res
            .status(400)
            .json({ error: "Only PDF files are supported." });
        }
        return res.status(400).json({ error: "Invalid file upload." });
      }
      next();
    });
  },
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      const job = await queue.add(
        "file-ready",
        {
          userId: req.userId,
          filename: req.file.originalname,
          destination: req.file.destination,
          path: req.file.path,
        },
        {
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 5000,
          },
        }
      );

      return res.json({ message: "uploaded", jobId: job.id });
    } catch (err) {
      console.error("Failed to enqueue:", err.message);
      return res
        .status(503)
        .json({ error: "Processing service is temporarily unavailable." });
    }
  }
);

app.get("/documents", requireAuth, apiRateLimiter, async (req, res) => {
  try {
    const documents = await listUserDocuments(req.userId);
    return res.json({ documents });
  } catch (err) {
    console.error("List documents error:", err.message);
    return res.status(500).json({ error: "Failed to load documents." });
  }
});

app.get("/documents/:id/status", requireAuth, apiRateLimiter, async (req, res) => {
  try {
    const job = await queue.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }

    const data =
      typeof job.data === "string" ? JSON.parse(job.data) : job.data;
    if (data?.userId && data.userId !== req.userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const state = await job.getState();
    return res.json({
      status: state,
      failedReason: state === "failed" ? "Document processing failed." : null,
    });
  } catch (err) {
    console.error("Status check error:", err.message);
    return res.status(500).json({ error: "Failed to check job status." });
  }
});

app.delete(
  "/documents/:filename",
  requireAuth,
  apiRateLimiter,
  async (req, res) => {
    try {
      const filename = path.basename(req.params.filename);
      if (!filename) {
        return res.status(400).json({ error: "Filename is required." });
      }

      await deleteDocumentVectors(req.userId, filename);

      // Remove matching uploaded files from disk
      try {
        const files = await fs.readdir(UPLOADS_DIR);
        const matching = files.filter((f) => f.endsWith(`-${filename}`));
        await Promise.all(
          matching.map((f) => fs.unlink(path.join(UPLOADS_DIR, f)).catch(() => null))
        );
      } catch {
        // Ignore if uploads dir does not exist
      }
      
      return res.json({ deleted: filename });
    } catch (err) {
      console.error("Delete document error:", err.message);
      return res.status(500).json({ error: "Failed to delete document." });
    }
  }
);

app.get("/chat", requireAuth, apiRateLimiter, async (req, res) => {
  const userQuery = typeof req.query.message === "string" ? req.query.message.trim() : "";
  const sourceFilter =
    typeof req.query.source === "string" && req.query.source.trim()
      ? req.query.source.trim()
      : null;

  if (!userQuery) {
    return res.status(400).json({ error: "No message provided" });
  }

  // Prepare SSE headers
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const sendEvent = (payload) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    let chunks = [];
    try {
      const vectorStore = await getVectorStore();
      const retriever = vectorStore.asRetriever({
        k: 4,
        filter: buildRetrievalFilter(req.userId, sourceFilter),
      });
      chunks = await retriever.invoke(userQuery);
    } catch (vecErr) {
      console.warn("Vector retrieval skipped:", vecErr.message);
      chunks = [];
    }

    if (chunks.length === 0) {
      sendEvent({
        type: "token",
        text: "I couldn't find relevant information in your uploaded documents.",
      });
      sendEvent({ type: "sources", sources: [] });
      sendEvent({ type: "done" });
      return res.end();
    }

    const context = chunks
      .map((c) => `[Page ${c.metadata.pageNumber}] ${c.pageContent}`)
      .join("\n\n");

    const stream = await llm.stream([
      [
        "system",
        `Answer the user's question directly and concisely using only the context below.
Do not start with phrases like "Based on the provided document" or "According to the text".
Do not include inline page citations like "(Page 1)" in your answer; page references are displayed separately.
If the answer is not in the context, reply plainly: "I couldn't find that in your uploaded documents."

Context:
${context}`,
      ],
      ["human", userQuery],
    ]);

    for await (const chunk of stream) {
      const text =
        typeof chunk.content === "string"
          ? chunk.content
          : Array.isArray(chunk.content)
            ? chunk.content.map((p) => p.text ?? "").join("")
            : "";

      if (text) {
        sendEvent({ type: "token", text });
      }
    }

    const sources = chunks.map((c) => ({
      source: c.metadata.source,
      pageNumber: c.metadata.pageNumber,
    }));

    sendEvent({ type: "sources", sources });
    sendEvent({ type: "done" });
    return res.end();
  } catch (err) {
    console.error("Chat error:", err.message);
    sendEvent({
      type: "error",
      error: "Unable to generate a response right now.",
    });
    return res.end();
  }
});

// Global fallback error handler (never expose stack traces)
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err?.message);
  if (res.headersSent) {
    return next(err);
  }
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Server started on port: ${PORT}`);
});

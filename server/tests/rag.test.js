import test from "node:test";
import assert from "node:assert/strict";
import {
  buildRetrievalFilter,
  deduplicateSources,
  filterAndFormatChunks,
} from "../lib/rag.js";

test("filterAndFormatChunks removes blank chunks and attaches userId + metadata", () => {
  const rawChunks = [
    { pageContent: "   \n\t  ", metadata: { loc: { pageNumber: 1 } } },
    { pageContent: "React is a UI library.", metadata: { loc: { pageNumber: 2 } } },
    { pageContent: "", metadata: { loc: { pageNumber: 3 } } },
    { pageContent: "Components compose UI.", metadata: { pageNumber: 4 } },
  ];

  const result = filterAndFormatChunks(rawChunks, {
    userId: "user_123",
    filename: "intro.pdf",
  });

  assert.equal(result.length, 2);
  assert.deepEqual(result[0], {
    pageContent: "React is a UI library.",
    metadata: { userId: "user_123", source: "intro.pdf", pageNumber: 2 },
  });
  assert.deepEqual(result[1], {
    pageContent: "Components compose UI.",
    metadata: { userId: "user_123", source: "intro.pdf", pageNumber: 4 },
  });
});

test("filterAndFormatChunks throws if userId or filename is missing", () => {
  assert.throws(
    () => filterAndFormatChunks([], { userId: "", filename: "a.pdf" }),
    /userId and filename are required/
  );
});

test("buildRetrievalFilter scopes strictly to userId and optional source", () => {
  const userOnly = buildRetrievalFilter("user_abc");
  assert.deepEqual(userOnly, {
    must: [{ key: "metadata.userId", match: { value: "user_abc" } }],
  });

  const withSource = buildRetrievalFilter("user_abc", "  guide.pdf  ");
  assert.deepEqual(withSource, {
    must: [
      { key: "metadata.userId", match: { value: "user_abc" } },
      { key: "metadata.source", match: { value: "guide.pdf" } },
    ],
  });
});

test("deduplicateSources removes duplicate (source, pageNumber) pairs", () => {
  const input = [
    { source: "a.pdf", pageNumber: 1 },
    { source: "a.pdf", pageNumber: 1 },
    { source: "a.pdf", pageNumber: 2 },
    { source: "b.pdf", pageNumber: 1 },
  ];

  assert.deepEqual(deduplicateSources(input), [
    { source: "a.pdf", pageNumber: 1 },
    { source: "a.pdf", pageNumber: 2 },
    { source: "b.pdf", pageNumber: 1 },
  ]);
});

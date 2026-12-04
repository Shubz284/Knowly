/**
 * Filters out blank/whitespace-only chunks and attaches per-user metadata.
 */
export function filterAndFormatChunks(chunks, { userId, filename }) {
  if (!userId || !filename) {
    throw new Error("userId and filename are required");
  }

  return (chunks || [])
    .filter((c) => typeof c?.pageContent === "string" && c.pageContent.trim().length > 0)
    .map((c) => ({
      pageContent: c.pageContent,
      metadata: {
        userId,
        source: filename,
        pageNumber: c.metadata?.loc?.pageNumber ?? c.metadata?.pageNumber ?? 1,
      },
    }));
}

/**
 * Builds the Qdrant filter ensuring retrieval is strictly scoped to the user
 * (and optionally a specific PDF filename).
 */
export function buildRetrievalFilter(userId, sourceFilter = null) {
  if (!userId) {
    throw new Error("userId is required for retrieval");
  }

  const must = [{ key: "metadata.userId", match: { value: userId } }];

  if (typeof sourceFilter === "string" && sourceFilter.trim().length > 0) {
    must.push({
      key: "metadata.source",
      match: { value: sourceFilter.trim() },
    });
  }

  return { must };
}

/**
 * Deduplicates citations by (source, pageNumber).
 */
export function deduplicateSources(sources) {
  return (sources || []).filter(
    (item, index, arr) =>
      arr.findIndex(
        (other) =>
          other.source === item.source && other.pageNumber === item.pageNumber
      ) === index
  );
}

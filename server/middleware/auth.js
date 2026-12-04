import crypto from "crypto";

const jwksCache = {
  keys: new Map(),
  fetchedAt: 0,
};

const JWKS_TTL_MS = 60 * 60 * 1000; // 1 hour

function decodeBase64Url(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

async function getPublicKeyForKid(kid, issuer) {
  const now = Date.now();
  if (now - jwksCache.fetchedAt > JWKS_TTL_MS || !jwksCache.keys.has(kid)) {
    const jwksUrl = `${issuer.replace(/\/$/, "")}/.well-known/jwks.json`;
    const res = await fetch(jwksUrl);
    if (!res.ok) {
      throw new Error(`Failed to fetch JWKS (${res.status})`);
    }
    const data = await res.json();
    jwksCache.keys.clear();
    for (const jwk of data.keys || []) {
      if (jwk.kid) {
        const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
        jwksCache.keys.set(jwk.kid, publicKey);
      }
    }
    jwksCache.fetchedAt = now;
  }
  return jwksCache.keys.get(kid) || null;
}

export async function verifyClerkToken(token) {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed token");
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString("utf8"));
  const payload = JSON.parse(decodeBase64Url(payloadB64).toString("utf8"));

  if (header.alg !== "RS256" || !header.kid) {
    throw new Error("Unsupported token algorithm");
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) {
    throw new Error("Token expired");
  }
  if (typeof payload.nbf === "number" && payload.nbf > nowSec + 5) {
    throw new Error("Token not yet active");
  }

  const expectedIssuer = process.env.CLERK_ISSUER_URL;
  const tokenIssuer = payload.iss;
  if (!tokenIssuer || (expectedIssuer && tokenIssuer !== expectedIssuer)) {
    throw new Error("Invalid token issuer");
  }

  const publicKey = await getPublicKeyForKid(header.kid, tokenIssuer);
  if (!publicKey) {
    throw new Error("Unknown signing key");
  }

  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signature = decodeBase64Url(signatureB64);
  const isValid = verifier.verify(publicKey, signature);
  if (!isValid) {
    throw new Error("Invalid token signature");
  }

  if (!payload.sub) {
    throw new Error("Missing subject in token");
  }

  return payload;
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const payload = await verifyClerkToken(token);
    req.userId = payload.sub;
    next();
  } catch (err) {
    console.warn("Auth rejected:", err.message);
    return res.status(401).json({ error: "Invalid or expired session" });
  }
}

export function createRateLimiter({ windowMs = 60_000, maxRequests = 60 } = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.userId || req.ip || "anonymous";
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now - record.start > windowMs) {
      hits.set(key, { count: 1, start: now });
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      return res
        .status(429)
        .json({ error: "Too many requests. Please wait a moment and try again." });
    }

    next();
  };
}

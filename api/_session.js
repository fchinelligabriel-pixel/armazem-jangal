import crypto from "node:crypto";

export const ALLOWED_EMAILS = [
  "juniorleandro621@gmail.com",
  "fchinelli.gabriel@gmail.com"
];

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

function getSigningSecret() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || "fallback-local-secret";
}

export function signSessionToken(email) {
  const payload = Buffer.from(
    JSON.stringify({ email: email.toLowerCase(), exp: Date.now() + TOKEN_TTL_MS })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data?.email || !data?.exp || Date.now() > data.exp) return null;
    const email = String(data.email).toLowerCase();
    if (!ALLOWED_EMAILS.includes(email)) return null;
    return { email };
  } catch {
    return null;
  }
}

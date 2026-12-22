import crypto from "node:crypto";
import { ALLOWED_EMAILS, signSessionToken, verifySessionToken } from "./_session.js";

const PASSWORD_SALT = "jangal-salt-2026:";
const PASSWORD_HASH = "015a0b8a0dbd66d5859c347c47ba21063929f001c1aa8e5d11846d44480bb86f";

function isPasswordValid(password) {
  const digest = crypto
    .createHash("sha256")
    .update(PASSWORD_SALT + String(password || ""))
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(PASSWORD_HASH));
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});

    if (body.action === "login") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");

      if (!ALLOWED_EMAILS.includes(email)) {
        return res.status(403).json({ error: "Este email não tem permissão de acesso." });
      }

      if (!isPasswordValid(password)) {
        return res.status(401).json({ error: "Email ou senha incorretos." });
      }

      const token = signSessionToken(email);
      return res.status(200).json({
        access_token: token,
        refresh_token: token,
        user: { email }
      });
    }

    if (body.action === "refresh") {
      const user = verifySessionToken(body.refresh_token);
      if (!user) {
        return res.status(401).json({ error: "Sessão expirada. Faça login novamente." });
      }

      const token = signSessionToken(user.email);
      return res.status(200).json({
        access_token: token,
        refresh_token: token,
        user: { email: user.email }
      });
    }

    return res.status(400).json({ error: "Ação inválida." });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

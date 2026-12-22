import { createClient } from "@supabase/supabase-js";
import { verifySessionToken } from "./_session.js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const authHeader = req.headers.authorization || req.headers.Authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const user = verifySessionToken(token);

  if (!user) {
    return res.status(401).json({ error: "Não autorizado. Faça login." });
  }

  if (req.method === "GET") {
    const { data, error } = await supabase
      .from("armazem_state")
      .select("suppliers, orders, deliveries, updated_at")
      .eq("id", "default")
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json({
      suppliers: data?.suppliers ?? null,
      orders: data?.orders ?? {},
      deliveries: data?.deliveries ?? {},
      updatedAt: data?.updated_at ?? null
    });
  }

  if (req.method === "POST") {
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});

      const { data: current, error: readError } = await supabase
        .from("armazem_state")
        .select("suppliers, orders, deliveries")
        .eq("id", "default")
        .single();

      if (readError && readError.code !== "PGRST116") {
        return res.status(500).json({ error: readError.message });
      }

      const merged = {
        id: "default",
        suppliers: Array.isArray(body.suppliers) ? body.suppliers : (current?.suppliers ?? null),
        orders: { ...(current?.orders || {}), ...(body.orders || {}) },
        deliveries: { ...(current?.deliveries || {}), ...(body.deliveries || {}) },
        updated_at: new Date().toISOString()
      };

      const { error: upsertError } = await supabase
        .from("armazem_state")
        .upsert(merged);

      if (upsertError) {
        return res.status(500).json({ error: upsertError.message });
      }

      return res.status(200).json({
        suppliers: merged.suppliers,
        orders: merged.orders,
        deliveries: merged.deliveries,
        updatedAt: merged.updated_at
      });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  return res.status(405).send("Method not allowed");
}

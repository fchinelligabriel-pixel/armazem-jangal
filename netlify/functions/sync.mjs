import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("armazem-jangal");

  if (req.method === "GET") {
    const data = await store.get("state", { type: "json" });
    return Response.json(
      data || { suppliers: null, orders: {}, deliveries: {}, updatedAt: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (req.method === "POST") {
    try {
      const body = await req.json();
      const current = (await store.get("state", { type: "json" })) || {
        suppliers: null,
        orders: {},
        deliveries: {}
      };

      const merged = {
        suppliers: Array.isArray(body.suppliers) ? body.suppliers : current.suppliers,
        orders: { ...(current.orders || {}), ...(body.orders || {}) },
        deliveries: { ...(current.deliveries || {}), ...(body.deliveries || {}) },
        updatedAt: new Date().toISOString()
      };

      await store.setJSON("state", merged);
      return Response.json(merged, { headers: { "Cache-Control": "no-store" } });
    } catch (err) {
      return Response.json({ error: err.message }, { status: 400 });
    }
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = {
  path: "/api/sync"
};

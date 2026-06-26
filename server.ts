import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initialize Supabase client to prevent crashing on boot if env keys are not provided yet.
let supabaseClient: any = null;

function getSupabase() {
  if (!supabaseClient) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    if (!url || !key) {
      return null;
    }
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
}

// API: Check connection status and configuration
app.get("/api/config", (req, res) => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  const isOk = !!(url && key);
  res.json({
    configured: isOk,
    url: url ? url : null
  });
});

// API: GET Table rows
app.get("/api/db/:table", async (req, res) => {
  const { table } = req.params;
  const db = getSupabase();
  if (!db) {
    return res.status(400).json({ error: "Supabase parameters missing in environment. Declare SUPABASE_URL and SUPABASE_ANON_KEY." });
  }

  try {
    const { data, error } = await db
      .from(table)
      .select("*");

    if (error) {
      return res.status(500).json({ error: error.message, code: error.code });
    }
    return res.json(data || []);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// API: POST Single Row Upsert
app.post("/api/db/:table", async (req, res) => {
  const { table } = req.params;
  const db = getSupabase();
  if (!db) {
    return res.status(400).json({ error: "Supabase parameters missing in environment." });
  }

  try {
    const payload = req.body;
    const { data, error } = await db
      .from(table)
      .upsert(payload, { onConflict: 'id' });

    if (error) {
      return res.status(500).json({ error: error.message, code: error.code });
    }
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// API: POST Single Row Direct Insert
app.post("/api/db/:table/insert", async (req, res) => {
  const { table } = req.params;
  const db = getSupabase();
  if (!db) {
    return res.status(400).json({ error: "Supabase parameters missing in environment." });
  }

  try {
    const payload = req.body;
    // Map object to an array of a single item as requested: .insert([...])
    const insertPayload = Array.isArray(payload) ? payload : [payload];

    console.log(`[Supabase Insert DEBUG] Table: "${table}", Data payload size: ${insertPayload.length}`);
    console.log(`[Payload Object Send]:`, JSON.stringify(insertPayload));

    // Perform direct insert in Supabase client
    const { data, error } = await db
      .from(table)
      .insert(insertPayload);

    if (error) {
      console.error(`❌ [Supabase Client Error] Table: ${table}.`);
      console.error(`   - Error Code: ${error.code}`);
      console.error(`   - Error Message: ${error.message}`);
      console.error(`   - Error Details: ${error.details || "None provided"}`);
      console.error(`   - Error Hint: ${error.hint || "None provided"}`);
      return res.status(500).json({
        error: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
    }

    console.log(`✅ [Supabase Insert Success] Recorded inserted successfully in table: ${table}`);
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error(`❌ [Exception in server insert] Table: ${table}:`, err);
    return res.status(500).json({ error: err.message || String(err) });
  }
});

// API: POST Bulk Rows Sync
app.post("/api/db/:table/sync", async (req, res) => {
  const { table } = req.params;
  const db = getSupabase();
  if (!db) {
    return res.status(400).json({ error: "Supabase parameters missing in environment." });
  }

  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: "Payload 'items' must be an array" });
    }

    const { data, error } = await db
      .from(table)
      .upsert(items, { onConflict: 'id' });

    if (error) {
      return res.status(500).json({ error: error.message, code: error.code });
    }
    return res.json({ success: true, count: items.length });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// API: DELETE Row
app.delete("/api/db/:table/:id", async (req, res) => {
  const { table, id } = req.params;
  const db = getSupabase();
  if (!db) {
    return res.status(400).json({ error: "Supabase parameters missing in environment." });
  }

  try {
    const { error } = await db
      .from(table)
      .delete()
      .eq("id", id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Mount Vite middleware for dev or Static asset handlers for prod and start server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Atelier POS running on port ${PORT}`);
  });
}

startServer();

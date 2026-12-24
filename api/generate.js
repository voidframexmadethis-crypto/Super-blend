const MAX_PROMPT = 2000;

module.exports = async (req, res) => {
  if (req.method === "GET") {
    const connected = Boolean(process.env.TRELLIS_WORKER_URL && process.env.TRELLIS_WORKER_SECRET);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      ok: true,
      engine: connected ? "trellis-text-xlarge" : "not-connected",
      connected,
      mode: "direct-text-to-3d",
      message: connected
        ? "TRELLIS worker connection is configured."
        : "The studio is ready, but its GPU worker has not been connected yet."
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Use GET for status or POST to generate." });
  }

  const workerUrl = process.env.TRELLIS_WORKER_URL;
  const workerSecret = process.env.TRELLIS_WORKER_SECRET;
  if (!workerUrl || !workerSecret) {
    return res.status(503).json({
      error: "The TRELLIS AI engine is not connected yet. The studio will not substitute a fake procedural model."
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const prompt = String(body?.prompt || "").trim();
  if (!prompt) return res.status(400).json({ error: "Enter a description first." });
  if (prompt.length > MAX_PROMPT) {
    return res.status(400).json({ error: "Prompt must be 2,000 characters or fewer." });
  }

  const quality = ["fast", "balanced", "high", "ultra"].includes(body?.quality)
    ? body.quality : "balanced";

  try {
    const upstream = await fetch(new URL("/generate", workerUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Worker-Token": workerSecret
      },
      body: JSON.stringify({ prompt, quality }),
      signal: AbortSignal.timeout(240000)
    });

    if (!upstream.ok) {
      const detail = await upstream.json().catch(() => ({}));
      return res.status(upstream.status >= 500 ? 502 : upstream.status).json({
        error: detail.detail || detail.error || "The TRELLIS worker could not generate this model."
      });
    }

    const model = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", "model/gltf-binary");
    res.setHeader("Content-Disposition", 'attachment; filename="viczx-trellis-model.glb"');
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-VICZX-Engine", "TRELLIS-text-xlarge");
    return res.status(200).send(model);
  } catch (error) {
    return res.status(502).json({
      error: error.name === "TimeoutError"
        ? "The GPU worker took too long to respond. Try again when the worker is available."
        : "The GPU worker could not be reached. Check its service status."
    });
  }
};

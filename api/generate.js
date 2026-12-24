const MODEL = "hunyuan-3d/v3.6/text-to-3d";
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  const key = process.env.FAL_KEY;
  if (!key) return res.status(503).json({ error: "The secure AI connection is not configured on the server yet. No model was generated or charged." });
  try {
    const body = req.body || {};
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt || prompt.length > 1024) return res.status(400).json({ error: "Enter a prompt between 1 and 1024 characters." });
    const quality = ["draft", "standard", "high", "ultra"].includes(body.quality) ? body.quality : "standard";
    const settings = {
      draft: { face_count: 100000, texture_resolution: "2k" },
      standard: { face_count: 300000, texture_resolution: "2k" },
      high: { face_count: 800000, texture_resolution: "4k" },
      ultra: { face_count: 1500000, texture_resolution: "4k" }
    }[quality];
    const response = await fetch("https://queue.fal.run/" + MODEL, {
      method: "POST",
      headers: { "Authorization": "Key " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, generate_type: "Normal", enable_pbr: true, ...settings })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return res.status(response.status >= 500 ? 502 : response.status).json({ error: data.detail || data.error || "The AI provider rejected the generation request." });
    if (!data.request_id) return res.status(502).json({ error: "The AI provider did not return a request ID." });
    return res.status(202).json({ request_id: data.request_id });
  } catch (error) {
    return res.status(502).json({ error: "Could not reach the 3D generation service. Please try again." });
  }
};

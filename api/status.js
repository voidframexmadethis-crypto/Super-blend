const MODEL_PATH = "hunyuan-3d/v3.6";
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed." });
  const key = process.env.FAL_KEY;
  if (!key) return res.status(503).json({ error: "The secure AI connection is not configured on the server." });
  const id = typeof req.query.request_id === "string" ? req.query.request_id : "";
  if (!/^[0-9a-f-]{20,}$/i.test(id)) return res.status(400).json({ error: "Invalid generation request ID." });
  const base = "https://queue.fal.run/" + MODEL_PATH + "/requests/" + encodeURIComponent(id);
  const headers = { "Authorization": "Key " + key };
  try {
    const statusResponse = await fetch(base + "/status", { headers });
    const status = await statusResponse.json().catch(() => ({}));
    if (!statusResponse.ok) return res.status(statusResponse.status >= 500 ? 502 : statusResponse.status).json({ error: status.detail || "Could not check generation status." });
    if (status.status !== "COMPLETED") return res.status(200).json({ status: status.status, queue_position: status.queue_position });
    if (status.error) return res.status(200).json({ status: "FAILED", error: status.error });
    const resultResponse = await fetch(base, { headers });
    const result = await resultResponse.json().catch(() => ({}));
    if (!resultResponse.ok) return res.status(502).json({ error: result.detail || "The completed model could not be retrieved." });
    const modelUrl = result.model_glb && result.model_glb.url;
    if (typeof modelUrl !== "string" || !modelUrl.startsWith("https://")) return res.status(502).json({ error: "The provider completed the job but did not return a GLB model." });
    return res.status(200).json({ status: "COMPLETED", model_url: modelUrl, thumbnail: result.thumbnail || null });
  } catch (error) {
    return res.status(502).json({ error: "Could not reach the 3D generation service." });
  }
};

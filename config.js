// Dirección del servidor (Cloudflare Worker). En local se usa el de `wrangler dev`.
window.CONFIG = {
  api: location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? "http://localhost:8787"
    : "https://loteria-api.adriangc0.workers.dev",
};

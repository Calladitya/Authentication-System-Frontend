import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function githubPagesFallback(base) {
  return {
    name: "github-pages-spa-fallback",
    generateBundle() {
      const source = `<!doctype html><html><head><meta charset="utf-8"><title>Redirecting…</title></head><body><script>const base=${JSON.stringify(base)};const path=window.location.pathname.startsWith(base)?window.location.pathname.slice(base.length):window.location.pathname.replace(/^\\/+/,"");const route="/"+path+window.location.search+window.location.hash;window.location.replace(base+"?route="+encodeURIComponent(route));</script></body></html>`;
      this.emitFile({ type: "asset", fileName: "404.html", source });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = env.VITE_BASE_PATH || "/";
  return {
    base,
    plugins: [react(), tailwindcss(), githubPagesFallback(base)],
    server: { port: 5173, strictPort: true },
  };
});

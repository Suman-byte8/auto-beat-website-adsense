import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In `npm run dev` there is no prerender, so serve the per-article JSON that
// scripts/prerender.mjs writes for production (/post-content/<slug>.json)
// straight from the file scripts/fetch-posts.mjs downloaded.
function devPostContent() {
  const file = path.resolve(__dirname, "src/content/supabase/content.json");
  return {
    name: "autobeat-dev-post-content",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/post-content", (req, res, next) => {
        const slug = decodeURIComponent((req.url || "").replace(/^\//, "").replace(/\.json(\?.*)?$/, ""));
        let all = {};
        try {
          all = JSON.parse(fs.readFileSync(file, "utf8"));
        } catch {
          // no Supabase download yet
        }
        if (typeof all[slug] !== "string") return next();
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ slug, html: all[slug] }));
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), devPostContent()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  ssr: {
    // CommonJS packages without proper ESM named exports — bundle them into the
    // prerender build (vite build --ssr) instead of importing them from node_modules.
    noExternal: ["react-helmet-async"],
  },
});

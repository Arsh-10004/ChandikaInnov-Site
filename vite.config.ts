import { reactRouter } from "@react-router/dev/vite";
import { defineConfig, type Plugin } from "vite";

/** Where GitHub Pages serves the site: the repository's name. Use "/" once it has a domain of its own. */
export const base = "/ChandikaInnov-Site/";

/** The pages name files in public/ from the root ("/images/..."); this puts them under `base`, so the page code stays the same as on main. */
const publicFiles: Plugin = {
  name: "public-files-under-base",
  enforce: "pre",
  transform(code, id) {
    if (/\/app\/.*\.tsx?(\?|$)/.test(id)) return { code: code.replace(/(["'`])\/(?=(?:images|brand|models)\/|favicon\.ico|apple-touch-icon\.png)/g, `$1${base}`), map: null };
  },
};

export default defineConfig({
  base,
  plugins: [publicFiles, reactRouter()],
  resolve: { tsconfigPaths: true },
});

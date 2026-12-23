import type { Config } from "@react-router/dev/config";
import { projects, services } from "./app/content";
import { base } from "./vite.config";

// The static branch: every page is written out as a file, so GitHub Pages can serve it. There is no server.
export default {
  ssr: false,
  basename: base,
  routeDiscovery: { mode: "initial" }, // a dozen pages: know them all from the start
  prerender: ["/", "/about-us", "/services", ...services.map((s) => `/services/${s.slug}`), "/how-we-work", "/our-work", ...projects.map((p) => `/our-work/${p.slug}`), "/contacts", "/privacy", "/sitemap.xml"],
} satisfies Config;

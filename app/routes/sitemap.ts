import { projects, services, site } from "~/content";

export function loader() {
  const paths = ["/", "/services", ...services.map((s) => `/services/${s.slug}`), "/how-we-work", "/our-work", ...projects.map((p) => `/our-work/${p.slug}`), "/about-us", "/contacts", "/privacy"];
  const urls = paths.map((p) => `<url><loc>${site.url}${p}</loc></url>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
}

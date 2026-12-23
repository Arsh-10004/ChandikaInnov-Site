import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("about-us", "routes/about.tsx"),
  route("services", "routes/services.tsx"),
  route("services/:slug", "routes/service.tsx"),
  route("how-we-work", "routes/how-we-work.tsx"),
  route("our-work", "routes/our-work.tsx"),
  route("our-work/:slug", "routes/case-study.tsx"),
  route("contacts", "routes/contacts.tsx"),
  route("privacy", "routes/privacy.tsx"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("*", "routes/catch-all.tsx"),
] satisfies RouteConfig;

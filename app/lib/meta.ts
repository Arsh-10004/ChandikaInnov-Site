import { site } from "~/content";

export function pageMeta(title: string, description: string, path: string) {
  const fullTitle = path === "/" ? title : `${title} | ${site.name}`;
  return [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: site.url + path },
    { property: "og:image", content: `${site.url}/og-image.png` },
    { tagName: "link", rel: "canonical", href: site.url + path },
  ];
}

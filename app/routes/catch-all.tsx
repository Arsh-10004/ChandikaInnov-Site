import { data, redirect } from "react-router";
import type { Route } from "./+types/catch-all";

// Addresses used by the old WordPress site.
const moved: Record<string, string> = {
  about: "/about-us",
  contact: "/contacts",
  "what-we-do": "/services",
  erp: "/services/erp-crm-modernization",
  "custom-software-development": "/services/custom-software-development",
};

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  const target = moved[params["*"].replace(/\/$/, "")];
  if (target) return redirect(target);
  throw data(null, { status: 404 });
}

export default function CatchAll() {
  return null;
}

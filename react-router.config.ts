import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  routeDiscovery: { mode: "initial" }, // a dozen pages: know them all from the start
  // The host handles HTTPS and passes plain http on, so the contact form only accepts these addresses. Add any new domain here.
  allowedActionOrigins: ["chandikainnov.com", "www.chandikainnov.com", "*.onrender.com"],
} satisfies Config;

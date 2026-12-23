import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  routeDiscovery: { mode: "initial" }, // a dozen pages: know them all from the start
} satisfies Config;

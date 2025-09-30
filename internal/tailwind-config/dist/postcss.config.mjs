import { createJiti } from "../../../node_modules/.pnpm/jiti@2.5.1/node_modules/jiti/lib/jiti.mjs";

const jiti = createJiti(import.meta.url, {
  "interopDefault": true,
  "alias": {
    "@vben/tailwind-config": "F:/project/SaasAdmin/internal/tailwind-config"
  },
  "transformOptions": {
    "babel": {
      "plugins": []
    }
  }
})

/** @type {import("F:/project/SaasAdmin/internal/tailwind-config/src/postcss.config.js")} */
const _module = await jiti.import("F:/project/SaasAdmin/internal/tailwind-config/src/postcss.config.ts");

export default _module?.default ?? _module;
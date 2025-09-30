import { createJiti } from "../../../node_modules/.pnpm/jiti@2.5.1/node_modules/jiti/lib/jiti.mjs";

const jiti = createJiti(import.meta.url, {
  "interopDefault": true,
  "alias": {
    "@vben/vsh": "F:/project/vue-vben-admin-main/scripts/vsh"
  },
  "transformOptions": {
    "babel": {
      "plugins": []
    }
  }
})

/** @type {import("F:/project/vue-vben-admin-main/scripts/vsh/src/index.js")} */
const _module = await jiti.import("F:/project/vue-vben-admin-main/scripts/vsh/src/index.ts");

export default _module?.default ?? _module;
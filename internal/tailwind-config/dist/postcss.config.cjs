const { createJiti } = require("../../../node_modules/.pnpm/jiti@2.5.1/node_modules/jiti/lib/jiti.cjs")

const jiti = createJiti(__filename, {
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
module.exports = jiti("F:/project/SaasAdmin/internal/tailwind-config/src/postcss.config.ts")
import { defineConfig } from "cypress";

export default defineConfig({
    e2e: {
        baseUrl: "https://partner.dev.softdebut.com",
        viewportWidth: 1440,
        viewportHeight: 900,
        setupNodeEvents(on, config) {
            // implement node event listeners here
        },
    },
});

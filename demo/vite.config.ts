import { defineConfig } from "vite";

// The demo is published as a GitHub Pages project site, so the assets need a fixed base path.
export default defineConfig({
    root: "demo",
    base: "/antlr4-c3/",
    build: {
        outDir: "dist",
        emptyOutDir: true,
    },
});

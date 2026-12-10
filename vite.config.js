// vite.config.js
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "path";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const API_Endpoint = env.VITE_API_Endpoint;
    const APP_Version = process.env.APP_VERSION || "0.0.0";

    return {
        base: "/devops/",
        build: {
            outDir: "dist",
            minify: "terser",
            terserOptions: {
                compress: {
                    drop_console: false,
                    pure_funcs: ["console.log", "console.info", "console.warn", "console.debug"],
                    drop_debugger: true,
                    collapse_vars: true,
                },
                mangle: true,
                keep_fnames: false,
            },
            rollupOptions: {
                input: {
                    main: resolve(__dirname, "index.html"),
                },
            },
        },
        plugins: [
            vue(),
            AutoImport({
                resolvers: [ElementPlusResolver()],
            }),
            Components({
                resolvers: [ElementPlusResolver()],
            }),
            {
                name: "inject-version",
                transformIndexHtml(html) {
                    return html.replace(/%APP_VERSION%/g, APP_Version);
                },
            },
        ],
        define: {
            __APP_VERSION__: JSON.stringify(APP_Version),
        },
        server: {
            host: "0.0.0.0",
            proxy: {
                "/api": {
                    target: API_Endpoint,
                    changeOrigin: true,
                    secure: false,
                },
                "/authui": {
                    target: API_Endpoint,
                    changeOrigin: true,
                    secure: false,
                },
            },
        },
    };
});

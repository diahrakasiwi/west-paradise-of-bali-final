import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react";

export default defineConfig({
    base: "/build/", // ini penting agar asset bisa diakses di shared hosting
    plugins: [
        laravel({
            input: ["resources/css/app.css", "resources/js/app.jsx"],
            refresh: true,
        }),
        react(),
    ],
    server: {
        hmr: {
            overlay: false, // Matikan error overlay biar tidak bikin crash
        },
    },
});

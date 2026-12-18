import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Na versão publicada, a página só carrega os próprios arquivos e não envia nada para fora. */
const seguranca = (): Plugin => ({
    name: "seguranca",
    apply: "build",
    transformIndexHtml: () => [{
        tag: "meta", injectTo: "head-prepend",
        attrs: {
            "http-equiv": "Content-Security-Policy",
            content: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; connect-src 'self' data: blob:; frame-src blob:; object-src blob:; base-uri 'none'; form-action 'none'"
        }
    }]
});

export default defineConfig({
    base: "./",                    // funciona em qualquer endereço: GitHub Pages ou site do TRE
    plugins: [react(), seguranca()],
    build: { chunkSizeWarningLimit: 2000 }
});

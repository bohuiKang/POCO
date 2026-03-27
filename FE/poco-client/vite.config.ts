import path from "path"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig, loadEnv } from "vite"
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.svg", "apple-touch-icon.png", "mask-icon.svg", "POCO_logo.png"],
        manifest: {
          name: "POCO - 실시간 마이데이터 자산관리",
          short_name: "POCO",
          description: "실시간 마이데이터 자산 및 예산 관리 서비스",
          theme_color: "#ffffff",
          background_color: "#ffffff",
          display: "standalone",
          icons: [
            { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
            { src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
          ],
        },
        devOptions: {
          enabled: true, // 개발 모드에서도 PWA 기능 활성화 (매니페스트 서빙)
          type: 'module'
        }
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "lottie-react": path.resolve(__dirname, "node_modules/lottie-react/build/index.es.js"),
      },
    },
    server: {
      proxy: {
        "/api": {
          target: env.VITE_DEV_API_TARGET || "http://127.0.0.1:8080",
          changeOrigin: true,
        },
        "/invest-api": {
          target: "http://127.0.0.1:8000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/invest-api/, ""),
        },
        "/ws": {
          target: "ws://127.0.0.1:8000",
          ws: true,
          changeOrigin: true,
        },
      },
    },
    preview: {
      host: '0.0.0.0',
      allowedHosts: ['j14b103.p.ssafy.io', 'poco-frontend'],
    },
  };
})
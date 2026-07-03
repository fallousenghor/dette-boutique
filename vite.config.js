import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Palette reprise de src/lib/theme.js pour que le manifest colle au design de l'app
const THEME_COLOR = "#233B44"; // slate profond (barre d'état / splash)
const BACKGROUND_COLOR = "#FAF6EC"; // papier ("chalk")

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "icons/apple-touch-icon.png"],
      manifest: {
        id: "/",
        name: "Ardoise — Registre de crédit boutique",
        short_name: "Ardoise",
        description:
          "Remplace le cahier de dettes de la boutique : clients, dettes, paiements et tableau de bord, installable comme une app.",
        lang: "fr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        theme_color: THEME_COLOR,
        background_color: BACKGROUND_COLOR,
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Permet à l'app de continuer à s'ouvrir hors connexion (point 3.1 du cahier des charges).
        // Les données restent en cache tant que Supabase n'a pas répondu ; dès que la connexion
        // revient, l'app se resynchronise automatiquement.
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname.endsWith(".supabase.co"),
            handler: "NetworkFirst",
            options: {
              cacheName: "supabase-api-cache",
              networkTimeoutSeconds: 5,
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: true, // permet de tester l'installation PWA même avec `npm run dev`
      },
    }),
  ],
  server: {
    host: true, // pour tester depuis un téléphone sur le même réseau Wi-Fi
    port: 5173,
  },
});

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MARTES FINANCE",
    short_name: "MARTES FINANCE",
    id: "/painel",
    categories: ["finance"],
    orientation: "any",
    dir: "ltr",
    description: "A inteligência financeira ao alcance de todos.",
    lang: "pt-AO",
    start_url: "/painel",
    scope: "/",
    display: "standalone",
    background_color: "#0b1f4d",
    theme_color: "#071330",
    shortcuts: [
      { name: "Nova receita", url: "/painel/receitas", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Nova despesa", url: "/painel/despesas", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    screenshots: [
      { src: "/screenshots/demonstracao.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Painel com dados de exemplo" },
      { src: "/screenshots/inicio.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Página inicial" },
    ],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/monochrome-512.png", sizes: "512x512", type: "image/png", purpose: "monochrome" },
    ],
  };
}

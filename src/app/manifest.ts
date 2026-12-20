import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VocabTracker - IELTS Mastery",
    short_name: "VocabTracker",
    description: "Vocabulary bank, IELTS practice and study plan in one place.",
    lang: "en",
    categories: ["education"],
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#4f46e5",
    // Lets the installed app appear in the phone's share sheet.
    share_target: {
      action: "/dashboard/vocab/add",
      method: "GET",
      params: { title: "title", text: "text", url: "url" },
    },
    screenshots: [
      { src: "/pwa/screenshot-narrow.png", sizes: "750x1334", type: "image/png", form_factor: "narrow", label: "Dashboard with today's step" },
      { src: "/pwa/screenshot-wide.png", sizes: "1440x900", type: "image/png", form_factor: "wide", label: "Dashboard on desktop" },
    ],
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

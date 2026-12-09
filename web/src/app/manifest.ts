import type { MetadataRoute } from "next";

// Lets phones add Dubai Welcome to the home screen with the arch icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dubai Welcome",
    short_name: "Dubai Welcome",
    description: "Photograph or upload a letter and Dubai Welcome tells you what it means, whether to act, and by when.",
    start_url: "/",
    display: "standalone",
    background_color: "#0F2F2B",
    theme_color: "#0F2F2B",
    icons: [
      { src: "/icons/icon-light-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-light-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}

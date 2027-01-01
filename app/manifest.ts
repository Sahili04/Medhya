import type { MetadataRoute } from "next";

// Lets students add Medhya to the phone home screen.
export default function manifest(): MetadataRoute.Manifest {
  return { name: "MEDHYA", short_name: "MEDHYA", start_url: "/", display: "standalone", background_color: "#f7f3e8", theme_color: "#1f3d2b", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}

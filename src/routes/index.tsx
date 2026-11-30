import { createFileRoute } from "@tanstack/react-router";
import { SolarApp } from "@/components/solar/solar-app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Solar Panel Basic Knowledge | Learn & Plan" },
      { name: "description", content: "A beginner-friendly solar learning workshop with practical lessons, six calculators, DIY projects, and a locally saved system planner." },
      { property: "og:title", content: "Solar Panel Basic Knowledge | Learn & Plan" },
      { property: "og:description", content: "Understand. Calculate. Build. Learn solar energy, check system estimates, and save plans on your device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#173D35" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/solar-icon-192.png" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  component: Index,
});

function Index() {
  return <SolarApp />;
}

import { createFileRoute } from "@tanstack/react-router";
import { ScamlensApp } from "@/components/scamlens-app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SCAMLENS — Think Before You Click" },
      { name: "description", content: "A private, browser-based cybersecurity awareness and prompt engineering toolkit." },
      { property: "og:title", content: "SCAMLENS — Think Before You Click" },
      { property: "og:description", content: "Inspect suspicious messages, practice prompt engineering, and build safer digital habits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScamlensApp,
});

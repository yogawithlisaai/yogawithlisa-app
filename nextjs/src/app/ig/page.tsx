import type { Metadata } from "next";
import { TrackVisit } from "@/components/track-visit";
import { IgRedirect } from "./ig-redirect";

const title = "Yoga with Lisa Rose";
const description =
  "On-demand classes, recipes, an AI practice tracker, and wellness check-ins with Lisa.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title,
    description,
    images: [
      {
        url: "/og-instagram.jpg",
        width: 1080,
        height: 1350,
        alt: "Yoga with Lisa Rose: start a free class",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-instagram.jpg"],
  },
};

export default function InstagramLandingPage() {
  return (
    <>
      <TrackVisit path="/ig" source="instagram" />
      <IgRedirect />
    </>
  );
}

import type { Metadata } from "next";
import { DrawAndGuessView } from "@/views/draw-and-guess";
import { generateMetadata } from "@/utils/seo/generate-page-metadata";

export const metadata: Metadata = generateMetadata({
  title: "Draw & Guess – 10 Second Challenge",
  description:
    "Host a Draw & Guess party game with 153 built-in non-repeating scenes across 9 categories plus custom realistic photo support.",
});

export default function DrawAndGuessPage() {
  return <DrawAndGuessView />;
}

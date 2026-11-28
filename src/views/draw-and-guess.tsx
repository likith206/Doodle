import type { Metadata } from "next";
import { RobotProvider, RobotView } from "@/components/common/robot-view";
import { DrawAndGuessGame } from "@/components/draw-and-guess/draw-and-guess-game";
import { generateMetadata } from "@/utils/seo/generate-page-metadata";

export const drawAndGuessMetadata: Metadata = generateMetadata({
  title: "Draw & Guess – 10 Second Challenge",
  description:
    "Host a Draw & Guess party game with 67 built-in challenge photos plus custom realistic photo support.",
});

/**
 * Draw & Guess view — Server Component delegating game state and
 * controls to the `DrawAndGuessGame` client leaf.
 */
export const DrawAndGuessView = ({ robot = false }: { robot?: boolean }) => {
  return (
    <RobotProvider robot={robot}>
      {robot && <RobotView />}
      <main className="min-h-lvh w-full">
        <DrawAndGuessGame />
      </main>
    </RobotProvider>
  );
};

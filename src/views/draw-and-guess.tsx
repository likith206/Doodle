import { RobotProvider, RobotView } from "@/components/common/robot-view";
import { DrawAndGuessGame } from "@/components/draw-and-guess/draw-and-guess-game";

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

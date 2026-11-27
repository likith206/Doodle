import Link from "next/link";
import { RobotProvider, RobotView } from "@/components/common/robot-view";
import { SketchStudio } from "@/components/sketch/sketch-studio";

/**
 * Home view — Server Component delegating interactive sketch conversion
 * to the `SketchStudio` client leaf, plus a feature card linking to the
 * separate Draw & Guess challenge.
 */
export const HomeView = ({ robot = false }: { robot?: boolean }) => {
  return (
    <RobotProvider robot={robot}>
      {robot && <RobotView />}
      <main className="min-h-lvh w-full pb-16">
        <SketchStudio />

        <section
          aria-label="More features"
          className="mx-auto w-full max-w-5xl px-6"
        >
          <Link
            href="/draw-and-guess"
            className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-surface p-6 shadow-sm transition-colors duration-[var(--duration-fast)] ease-entrance hover:border-action-primary"
          >
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Party Game Feature
              </span>
              <h2 className="text-xl font-semibold text-foreground">
                Draw &amp; Guess – 10 Second Challenge
              </h2>
              <p className="text-sm text-muted">
                Host a 2s view + 40s Draw &amp; Guess round with 153 built-in
                non-repeating scenes across 9 categories, or upload realistic
                photos.
              </p>
            </div>

            <span className="rounded-control bg-action-primary px-5 py-2.5 text-sm font-semibold text-action-primary-text">
              Open Game →
            </span>
          </Link>
        </section>
      </main>
    </RobotProvider>
  );
};

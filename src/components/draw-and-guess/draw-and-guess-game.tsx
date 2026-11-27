"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import TextEngine from "spring-text-engine";
import { Hover } from "@/components/animation/springs/hover";
import { Inview } from "@/components/animation/springs/in-view";
import {
  CATEGORIES,
  GUESS_CATALOG,
  type Category,
  type GuessItem,
} from "@/lib/draw-and-guess/catalog";

const STORAGE_KEY = "doodleit:draw-and-guess:v1";
const OBSERVE_SECONDS = 2;
const DRAW_SECONDS = 10;
const GUESS_SECONDS = 30;
const TOTAL_TIMER_SECONDS = DRAW_SECONDS + GUESS_SECONDS; // 40s total

type CategoryFilter = "All" | Category | "Custom";
type GamePhase =
  | "idle"
  | "observing"
  | "drawing"
  | "guessing"
  | "revealed"
  | "completed";
type RoundOutcome = "correct" | "incorrect" | "skipped" | null;

interface CustomPhotoItem {
  id: string;
  title: string;
  category: "Custom";
  svg: string;
}

type PlayableItem = GuessItem | CustomPhotoItem;

interface PersistedProgress {
  selectedCategory: CategoryFilter;
  usedIds: string[];
  round: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  gameActive: boolean;
  currentId: string | null;
}

const DEFAULT_PROGRESS: PersistedProgress = {
  selectedCategory: "All",
  usedIds: [],
  round: 0,
  correctCount: 0,
  incorrectCount: 0,
  skippedCount: 0,
  gameActive: false,
  currentId: null,
};

function readStoredProgress(): PersistedProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      selectedCategory:
        parsed.selectedCategory === "All" ||
        parsed.selectedCategory === "Custom" ||
        CATEGORIES.includes(parsed.selectedCategory as Category)
          ? (parsed.selectedCategory as CategoryFilter)
          : "All",
      usedIds: Array.isArray(parsed.usedIds)
        ? parsed.usedIds.filter((id): id is string => typeof id === "string")
        : [],
      round:
        typeof parsed.round === "number" && parsed.round >= 0 ? parsed.round : 0,
      correctCount:
        typeof parsed.correctCount === "number" && parsed.correctCount >= 0
          ? parsed.correctCount
          : 0,
      incorrectCount:
        typeof parsed.incorrectCount === "number" && parsed.incorrectCount >= 0
          ? parsed.incorrectCount
          : 0,
      skippedCount:
        typeof parsed.skippedCount === "number" && parsed.skippedCount >= 0
          ? parsed.skippedCount
          : 0,
      gameActive: Boolean(parsed.gameActive),
      currentId: typeof parsed.currentId === "string" ? parsed.currentId : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: PersistedProgress = DEFAULT_PROGRESS;

function getProgressSnapshot(): PersistedProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = readStoredProgress();
    return cachedSnapshot;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function getServerProgressSnapshot(): PersistedProgress {
  return DEFAULT_PROGRESS;
}

function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function writeProgress(next: PersistedProgress) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = next;
  } catch {
    cachedSnapshot = next;
  }
  listeners.forEach((listener) => listener());
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Plays a loud, unmistakable 3-pulse buzzer/horn using sawtooth + square waves
 * so everyone in the room hears "STOP DRAWING!".
 */
function playStopDrawingBuzzer() {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const pulseOffsets = [0, 0.42, 0.84];
    const pulseDuration = 0.34;

    pulseOffsets.forEach((offset) => {
      const start = ctx.currentTime + offset;
      const oscMain = ctx.createOscillator();
      const oscHarmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      oscMain.type = "sawtooth";
      oscMain.frequency.setValueAtTime(780, start);
      oscMain.frequency.setValueAtTime(620, start + 0.16);

      oscHarmonic.type = "square";
      oscHarmonic.frequency.setValueAtTime(390, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.75, start + 0.02);
      gain.gain.setValueAtTime(0.75, start + pulseDuration - 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + pulseDuration);

      oscMain.connect(gain);
      oscHarmonic.connect(gain);
      gain.connect(ctx.destination);

      oscMain.start(start);
      oscHarmonic.start(start);
      oscMain.stop(start + pulseDuration);
      oscHarmonic.stop(start + pulseDuration);
    });
  } catch {
    // Ignore audio playback errors
  }
}

/** Plays a loud end-of-round buzzer when the 30s guess timer finishes. */
function playRoundEndBuzzer() {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const pulseOffsets = [0, 0.55];
    const pulseDuration = 0.45;

    pulseOffsets.forEach((offset) => {
      const start = ctx.currentTime + offset;
      const oscMain = ctx.createOscillator();
      const oscLow = ctx.createOscillator();
      const gain = ctx.createGain();

      oscMain.type = "sawtooth";
      oscMain.frequency.setValueAtTime(440, start);
      oscMain.frequency.linearRampToValueAtTime(310, start + pulseDuration);

      oscLow.type = "square";
      oscLow.frequency.setValueAtTime(220, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.75, start + 0.02);
      gain.gain.setValueAtTime(0.75, start + pulseDuration - 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, start + pulseDuration);

      oscMain.connect(gain);
      oscLow.connect(gain);
      gain.connect(ctx.destination);

      oscMain.start(start);
      oscLow.start(start);
      oscMain.stop(start + pulseDuration);
      oscLow.stop(start + pulseDuration);
    });
  } catch {
    // Ignore audio playback errors
  }
}

function titleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  return withoutExt
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const DrawAndGuessGame = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );

  const [customItems, setCustomItems] = useState<CustomPhotoItem[]>([]);
  const [phaseOverride, setPhaseOverride] = useState<GamePhase | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(OBSERVE_SECONDS);
  const [totalLeft, setTotalLeft] = useState<number>(TOTAL_TIMER_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [outcome, setOutcome] = useState<RoundOutcome>(null);
  const [imageError, setImageError] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [stopBeepBanner, setStopBeepBanner] = useState<boolean>(false);

  const allItems: PlayableItem[] = useMemo(
    () => [...GUESS_CATALOG, ...customItems],
    [customItems],
  );

  const phase: GamePhase =
    phaseOverride ??
    (progress.gameActive
      ? progress.currentId
        ? "observing"
        : "completed"
      : "idle");

  const setPhase = useCallback((next: GamePhase) => {
    setPhaseOverride(next);
  }, []);

  const setProgress = useCallback(
    (
      updater:
        | PersistedProgress
        | ((prev: PersistedProgress) => PersistedProgress),
    ) => {
      const current = getProgressSnapshot();
      const next = typeof updater === "function" ? updater(current) : updater;
      writeProgress(next);
    },
    [],
  );

  // Sync fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Multi-stage timer:
  // 1. observing (2s) -> hides image, starts drawing (10s) + 40s total timer
  // 2. drawing (10s, total 40->30) -> plays BEEP to stop drawing -> guessing (30s)
  // 3. guessing (30s, total 30->0) -> plays end tone -> stays ready for host verdict
  useEffect(() => {
    if (
      !isRunning ||
      (phase !== "observing" && phase !== "drawing" && phase !== "guessing")
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev > 1) {
          if (phase === "drawing" || phase === "guessing") {
            setTotalLeft((t) => Math.max(0, t - 1));
          }
          return prev - 1;
        }

        // Phase transition when sub-timer hits 0
        if (phase === "observing") {
          setPhase("drawing");
          setTotalLeft(TOTAL_TIMER_SECONDS);
          setStopBeepBanner(false);
          return DRAW_SECONDS;
        }

        if (phase === "drawing") {
          playStopDrawingBuzzer(); // Loud 3-pulse buzzer: STOP DRAWING!
          setStopBeepBanner(true);
          setPhase("guessing");
          setTotalLeft(GUESS_SECONDS);
          return GUESS_SECONDS;
        }

        // phase === "guessing" finished
        playRoundEndBuzzer();
        setIsRunning(false);
        setTotalLeft(0);
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, phase, setPhase]);

  const poolForCategory = useMemo(() => {
    if (progress.selectedCategory === "All") return allItems;
    return allItems.filter(
      (item) => item.category === progress.selectedCategory,
    );
  }, [allItems, progress.selectedCategory]);

  const usedSet = useMemo(() => new Set(progress.usedIds), [progress.usedIds]);

  const remainingItems = useMemo(
    () => poolForCategory.filter((item) => !usedSet.has(item.id)),
    [poolForCategory, usedSet],
  );

  const currentItem: PlayableItem | null = useMemo(
    () =>
      progress.currentId
        ? (allItems.find((item) => item.id === progress.currentId) ?? null)
        : null,
    [allItems, progress.currentId],
  );

  const drawNextRandom = useCallback(
    (
      baseProgress: PersistedProgress,
      autoStartTimer: boolean,
      extraCounts?: Partial<
        Pick<
          PersistedProgress,
          "correctCount" | "incorrectCount" | "skippedCount"
        >
      >,
    ) => {
      const pool =
        baseProgress.selectedCategory === "All"
          ? allItems
          : allItems.filter(
              (item) => item.category === baseProgress.selectedCategory,
            );
      const used = new Set(baseProgress.usedIds);
      const available = pool.filter((item) => !used.has(item.id));

      if (available.length === 0) {
        setProgress({
          ...baseProgress,
          ...extraCounts,
          gameActive: true,
          currentId: null,
        });
        setPhase("completed");
        setIsRunning(false);
        setTimeLeft(0);
        setTotalLeft(0);
        setOutcome(null);
        setImageError(false);
        setStopBeepBanner(false);
        return;
      }

      const picked = available[Math.floor(Math.random() * available.length)];
      setProgress({
        ...baseProgress,
        ...extraCounts,
        gameActive: true,
        currentId: picked.id,
        usedIds: [...baseProgress.usedIds, picked.id],
        round: baseProgress.round + 1,
      });
      setPhase("observing");
      setTimeLeft(OBSERVE_SECONDS);
      setTotalLeft(TOTAL_TIMER_SECONDS);
      setIsRunning(autoStartTimer);
      setOutcome(null);
      setImageError(false);
      setStopBeepBanner(false);
    },
    [allItems, setPhase, setProgress],
  );

  const handleUploadRealisticPhotos = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result !== "string") return;
        const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const title = titleFromFilename(file.name) || "Custom Photo";
        setCustomItems((prev) => [
          ...prev,
          { id, title, category: "Custom", svg: result },
        ]);
      };
      reader.readAsDataURL(file);
    });

    if (customInputRef.current) {
      customInputRef.current.value = "";
    }
  };

  const handleStartGame = () => {
    getAudioContext();
    drawNextRandom(progress, true);
  };

  const handleStartTimer = () => {
    if (!currentItem) return;
    getAudioContext();
    setPhase("observing");
    setTimeLeft(OBSERVE_SECONDS);
    setTotalLeft(TOTAL_TIMER_SECONDS);
    setIsRunning(true);
    setOutcome(null);
    setStopBeepBanner(false);
  };

  const handlePauseResume = () => {
    if (phase !== "observing" && phase !== "drawing" && phase !== "guessing") {
      return;
    }
    getAudioContext();
    setIsRunning((prev) => !prev);
  };

  const handleSkipImage = () => {
    if (!progress.gameActive) return;
    drawNextRandom(progress, true, {
      skippedCount: progress.skippedCount + 1,
    });
  };

  const handleRevealAnswer = () => {
    if (!currentItem) return;
    setIsRunning(false);
    setPhase("revealed");
  };

  const handleMarkOutcome = (result: "correct" | "incorrect") => {
    if (!currentItem || outcome !== null) return;
    setIsRunning(false);
    setOutcome(result);
    setPhase("revealed");
    setProgress((prev) => ({
      ...prev,
      correctCount:
        result === "correct" ? prev.correctCount + 1 : prev.correctCount,
      incorrectCount:
        result === "incorrect" ? prev.incorrectCount + 1 : prev.incorrectCount,
    }));
  };

  const handleNextImage = () => {
    drawNextRandom(progress, true);
  };

  const handleResetGame = () => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      selectedCategory: prev.selectedCategory,
    }));
    setPhase("idle");
    setTimeLeft(OBSERVE_SECONDS);
    setTotalLeft(TOTAL_TIMER_SECONDS);
    setIsRunning(false);
    setOutcome(null);
    setImageError(false);
    setStopBeepBanner(false);
  };

  const handleCategoryChange = (nextCategory: CategoryFilter) => {
    setProgress((prev) => ({
      ...prev,
      selectedCategory: nextCategory,
    }));
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const totalUsedInCategory = poolForCategory.length - remainingItems.length;
  const isTimerActivePhase =
    phase === "observing" || phase === "drawing" || phase === "guessing";
  const isFullViewportStage = phase !== "idle" && phase !== "completed";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle"
        >
          <span aria-hidden="true">←</span>
          Back to Sketch Studio
        </Link>

        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium tracking-wide uppercase text-muted">
          2s View • 10s Draw + Beep • 30s Guess
        </span>
      </div>

      <header className="flex flex-col items-center gap-3 text-center">
        <TextEngine
          tag="h1"
          mode="once"
          className="text-center justify-center text-3xl font-semibold tracking-tight leading-display text-foreground md:text-5xl"
          wordIn={{ y: "0%", opacity: 1 }}
          wordOut={{ y: "100%", opacity: 0 }}
        >
          Draw &amp; Guess – 10 Second Challenge
        </TextEngine>
        <p className="max-w-2xl text-sm text-muted md:text-base">
          Image shows full-screen for <strong>2 seconds</strong>, then hides
          automatically. A <strong>40-second timer</strong> runs:{" "}
          <strong>10s to draw</strong> (followed by a <strong>beep</strong> to
          stop drawing), then <strong>30s to guess</strong>.
        </p>
      </header>

      <Inview
        tag="section"
        mode="once"
        from={{ opacity: 0, y: 20 }}
        to={{ opacity: 1, y: 0 }}
      >
        <div
          ref={stageRef}
          className={
            isFullViewportStage
              ? "fixed inset-0 z-50 flex h-dvh w-screen flex-col items-center justify-center overflow-hidden bg-background"
              : "flex flex-col gap-6 rounded-card border border-border bg-surface p-6 shadow-sm md:p-8"
          }
        >
          {/* Floating Top Timer Bubble (during active round) */}
          {isFullViewportStage && (
            <div className="fixed top-4 left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center gap-4 rounded-full border border-border bg-surface/95 px-5 py-2.5 shadow-lg backdrop-blur-md">
              <div
                aria-live="polite"
                className={`flex size-14 shrink-0 items-center justify-center rounded-full border-4 bg-surface text-2xl font-bold tabular-nums shadow-sm transition-colors duration-[var(--duration-fast)] ease-entrance ${
                  timeLeft <= 3 && isTimerActivePhase
                    ? "border-danger text-danger"
                    : "border-action-primary text-foreground"
                }`}
              >
                {timeLeft}
              </div>

              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {phase === "observing" && "👀 Look Closely (2s)"}
                  {phase === "drawing" && "✏️ Draw Now! (10s)"}
                  {phase === "guessing" &&
                    (stopBeepBanner
                      ? "🔔 BEEP! Stop Drawing • Guess (30s)"
                      : "💬 Guess Now! (30s)")}
                  {phase === "revealed" && "Answer Revealed"}
                </span>
                <span className="text-xs text-muted">
                  Round {progress.round} • {totalUsedInCategory} used /{" "}
                  {remainingItems.length} left • 40s left: {totalLeft}s
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="rounded-full bg-action-primary px-3.5 py-1.5 text-xs font-semibold text-action-primary-text transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-action-primary-hover"
                >
                  Restart Timer
                </button>
                <button
                  type="button"
                  disabled={!isTimerActivePhase}
                  onClick={handlePauseResume}
                  className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle disabled:opacity-50"
                >
                  {isRunning ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle"
                >
                  {isFullscreen ? "Exit FS" : "Full Screen"}
                </button>
              </div>
            </div>
          )}

          {/* Setup Top Bar (shown when idle or completed) */}
          {!isFullViewportStage && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-control border border-border bg-surface-subtle px-4 py-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted">
                    Round
                  </span>
                  <p className="text-xl font-bold text-foreground">
                    {progress.round}
                  </p>
                </div>

                <div className="rounded-control border border-border bg-surface-subtle px-4 py-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted">
                    Used / Remaining
                  </span>
                  <p className="text-xl font-bold text-foreground">
                    {totalUsedInCategory}{" "}
                    <span className="text-sm font-normal text-muted">
                      / {remainingItems.length} left
                    </span>
                  </p>
                </div>

                <div className="rounded-control border border-border bg-surface-subtle px-4 py-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted">
                    Score (✓ / ✗ / ↷)
                  </span>
                  <p className="text-xl font-bold text-foreground">
                    {progress.correctCount} / {progress.incorrectCount} /{" "}
                    {progress.skippedCount}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={customInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleUploadRealisticPhotos(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => customInputRef.current?.click()}
                  className="rounded-control border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle"
                >
                  + Add Realistic Photos ({customItems.length})
                </button>

                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <span className="text-muted">Category:</span>
                  <select
                    aria-label="Select image category"
                    value={progress.selectedCategory}
                    onChange={(e) =>
                      handleCategoryChange(e.target.value as CategoryFilter)
                    }
                    className="rounded-control border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground focus:outline-none"
                  >
                    <option value="All">
                      All Categories ({allItems.length})
                    </option>
                    {customItems.length > 0 && (
                      <option value="Custom">
                        Realistic Photos ({customItems.length})
                      </option>
                    )}
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat} (
                        {GUESS_CATALOG.filter((i) => i.category === cat).length}
                        )
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          )}

          {/* Main Stage */}
          {phase === "idle" && (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-card border border-border bg-surface-subtle p-8 text-center">
              <div className="flex max-w-md flex-col items-center gap-4">
                <p className="text-2xl font-semibold text-foreground">
                  Ready to Play?
                </p>
                <p className="text-sm text-muted">
                  Optionally upload your own <strong>realistic photos</strong>{" "}
                  or use the {GUESS_CATALOG.length} built-in images, then click{" "}
                  <strong>Start Game</strong> to launch full-screen mode.
                </p>
                <Hover from={{ scale: 1 }} to={{ scale: 1.02 }}>
                  <button
                    type="button"
                    onClick={handleStartGame}
                    className="rounded-control bg-action-primary px-7 py-3 text-base font-semibold text-action-primary-text transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-action-primary-hover"
                  >
                    Start Game
                  </button>
                </Hover>
              </div>
            </div>
          )}

          {phase === "completed" && (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-card border border-border bg-surface-subtle p-8 text-center">
              <div className="flex max-w-md flex-col items-center gap-4">
                <p className="text-2xl font-semibold text-foreground">
                  All Prompts Used!
                </p>
                <p className="text-sm text-muted">
                  Every image in{" "}
                  <strong>
                    {progress.selectedCategory === "All"
                      ? "All Categories"
                      : progress.selectedCategory}
                  </strong>{" "}
                  has been played. Switch categories, add realistic photos, or
                  click <strong>Reset Game</strong>.
                </p>
                <button
                  type="button"
                  onClick={handleResetGame}
                  className="rounded-control bg-action-primary px-6 py-2.5 text-sm font-semibold text-action-primary-text transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-action-primary-hover"
                >
                  Reset Game
                </button>
              </div>
            </div>
          )}

          {phase === "observing" && currentItem && (
            <div className="flex h-full w-full items-center justify-center p-2">
              {!imageError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentItem.svg}
                  alt={currentItem.title}
                  onError={() => setImageError(true)}
                  className="h-dvh w-screen object-contain"
                />
              ) : (
                <div className="flex h-64 w-64 flex-col items-center justify-center rounded-card border border-danger/30 bg-danger-surface p-4 text-center">
                  <p className="text-sm font-medium text-danger">
                    Could not render image.
                  </p>
                  <p className="mt-2 text-xl font-bold text-foreground">
                    {currentItem.title}
                  </p>
                </div>
              )}
            </div>
          )}

          {phase === "drawing" && currentItem && (
            <div className="flex max-w-lg flex-col items-center gap-4 px-6 text-center">
              <div className="flex size-24 items-center justify-center rounded-full border-2 border-action-primary bg-surface text-4xl font-bold text-foreground shadow-sm">
                ✏️
              </div>
              <p className="text-3xl font-bold text-foreground md:text-4xl">
                Image Hidden — Draw Now!
              </p>
              <p className="text-base text-muted">
                10 seconds to draw from memory! A <strong>beep</strong> will
                sound when time is up.
              </p>
            </div>
          )}

          {phase === "guessing" && currentItem && (
            <div className="flex max-w-lg flex-col items-center gap-4 px-6 text-center">
              {stopBeepBanner && (
                <span className="rounded-full border border-danger/40 bg-danger-surface px-5 py-2 text-sm font-bold uppercase tracking-wider text-danger">
                  🔔 BEEP! Stop Drawing!
                </span>
              )}
              <div className="flex size-24 items-center justify-center rounded-full border-2 border-dashed border-action-primary bg-surface text-4xl font-bold text-foreground shadow-sm">
                ?
              </div>
              <p className="text-3xl font-bold text-foreground md:text-4xl">
                {timeLeft > 0 ? "Teammate 2: Guess Now!" : "Time's Up!"}
              </p>
              <p className="text-base text-muted">
                Host can mark <strong>Correct</strong>,{" "}
                <strong>Incorrect</strong>, or <strong>Reveal Answer</strong>{" "}
                below.
              </p>
            </div>
          )}

          {phase === "revealed" && currentItem && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 py-24 text-center">
              {!imageError && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentItem.svg}
                  alt={currentItem.title}
                  onError={() => setImageError(true)}
                  className="max-h-[62dvh] w-auto max-w-[90vw] rounded-card object-contain shadow-lg"
                />
              )}

              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {currentItem.category} • Answer
                </span>
                <p className="text-3xl font-bold text-foreground md:text-4xl">
                  {currentItem.title}
                </p>
              </div>

              {outcome && (
                <span className="rounded-full border border-border bg-surface px-4 py-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                  Marked: {outcome}
                </span>
              )}
            </div>
          )}

          {/* Floating Bottom Host Controls Bubble (during active round) */}
          {isFullViewportStage && (
            <div className="fixed bottom-4 left-1/2 z-50 flex max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full border border-border bg-surface/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
              <button
                type="button"
                disabled={phase === "revealed"}
                onClick={handleRevealAnswer}
                className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle disabled:opacity-50"
              >
                Reveal Answer
              </button>

              <button
                type="button"
                disabled={outcome !== null}
                onClick={() => handleMarkOutcome("correct")}
                className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle disabled:opacity-50"
              >
                ✓ Correct
              </button>

              <button
                type="button"
                disabled={outcome !== null}
                onClick={() => handleMarkOutcome("incorrect")}
                className="rounded-full border border-danger/40 bg-danger-surface px-4 py-1.5 text-xs font-semibold text-danger transition-colors duration-[var(--duration-fast)] ease-entrance hover:opacity-90 disabled:opacity-50"
              >
                ✗ Incorrect
              </button>

              <button
                type="button"
                onClick={handleSkipImage}
                className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle"
              >
                Skip Image
              </button>

              <button
                type="button"
                onClick={handleNextImage}
                className="rounded-full bg-action-primary px-4 py-1.5 text-xs font-semibold text-action-primary-text transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-action-primary-hover"
              >
                Next Image →
              </button>

              <button
                type="button"
                onClick={handleResetGame}
                className="rounded-full border border-danger/40 bg-surface px-4 py-1.5 text-xs font-medium text-danger transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-danger-surface"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </Inview>
    </div>
  );
};

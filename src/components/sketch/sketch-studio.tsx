"use client";

import { useRef, useState } from "react";
import TextEngine from "spring-text-engine";
import { Hover } from "@/components/animation/springs/hover";
import { Inview } from "@/components/animation/springs/in-view";
import { apiFetch, ApiClientError } from "@/lib/api-client";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

interface SketchResponse {
  sketchDataUrl: string;
  provider?: string;
}

export const SketchStudio = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [sketchDataUrl, setSketchDataUrl] = useState<string | null>(null);
  const [providerName, setProviderName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadImageFile = (file: File) => {
    setErrorMessage(null);

    if (
      !ACCEPTED_TYPES.includes(file.type) &&
      !/\.(jpe?g|png|webp)$/i.test(file.name)
    ) {
      setErrorMessage("Please upload a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage("Image size must be 10 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === "string") {
        setSourceDataUrl(result);
        setSketchDataUrl(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConvert = async () => {
    if (!sourceDataUrl || isGenerating) return;
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const data = await apiFetch<SketchResponse>("/api/sketch", {
        method: "POST",
        body: JSON.stringify({ imageDataUrl: sourceDataUrl }),
      });
      setSketchDataUrl(data.sketchDataUrl);
      setProviderName(data.provider ?? "Local PyTorch Doodle AI");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to generate sketch doodle.";
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setSourceDataUrl(null);
    setSketchDataUrl(null);
    setProviderName(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDownload = () => {
    if (!sketchDataUrl) return;
    const link = document.createElement("a");
    link.href = sketchDataUrl;
    link.download = "sketch-doodle.png";
    link.click();
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-12 md:py-16">
      <header className="flex flex-col items-center gap-4 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium tracking-wide uppercase text-muted">
          Sketch Doodle Studio
        </span>

        <TextEngine
          tag="h1"
          mode="once"
          className="text-center justify-center text-4xl font-semibold tracking-tight leading-display text-foreground md:text-6xl"
          wordIn={{ y: "0%", opacity: 1 }}
          wordOut={{ y: "100%", opacity: 0 }}
        >
          Turn any photo into a Sketch Doodle
        </TextEngine>

        <p className="max-w-xl text-base text-muted md:text-lg">
          Upload a portrait or snapshot and transform it into a bold, expressive
          pencil sketch doodle with crisp hand-drawn contours.
        </p>
      </header>

      <Inview
        tag="section"
        mode="once"
        from={{ opacity: 0, y: 24 }}
        to={{ opacity: 1, y: 0 }}
        className="rounded-card border border-border bg-surface p-6 shadow-sm md:p-8"
      >
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-control border border-danger/30 bg-danger-surface px-4 py-3 text-sm text-danger"
          >
            {errorMessage}
          </div>
        )}

        {!sourceDataUrl ? (
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload an image to convert into a sketch doodle"
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files[0];
              if (file) loadImageFile(file);
            }}
            className={`flex min-h-72 cursor-pointer flex-col items-center justify-center gap-4 rounded-card border-2 border-dashed p-8 text-center transition-colors duration-[var(--duration-fast)] ease-entrance ${
              isDragging
                ? "border-action-primary bg-surface-subtle"
                : "border-border bg-surface-subtle/50 hover:border-action-primary"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) loadImageFile(file);
              }}
            />

            <div className="flex size-14 items-center justify-center rounded-control bg-surface text-foreground shadow-sm">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-foreground">
                Drag and drop your image here, or click to browse
              </p>
              <p className="text-sm text-muted">
                JPG, PNG, or WEBP up to 10 MB
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <figure className="flex flex-col gap-3">
                <figcaption className="text-xs font-semibold tracking-wider uppercase text-muted">
                  Original Photo
                </figcaption>
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-control border border-border bg-surface-subtle p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sourceDataUrl}
                    alt="Original uploaded photo"
                    className="max-h-full max-w-full rounded-sm object-contain"
                  />
                </div>
              </figure>

              <figure className="flex flex-col gap-3">
                <figcaption className="flex items-center justify-between text-xs font-semibold tracking-wider uppercase text-muted">
                  <span>Sketch Doodle</span>
                  {sketchDataUrl && (
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs">
                      {providerName ?? "Local PyTorch Doodle AI"}
                    </span>
                  )}
                </figcaption>
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-control border border-border bg-surface-subtle p-3">
                  {sketchDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sketchDataUrl}
                      alt="Generated sketch doodle"
                      className="max-h-full max-w-full rounded-sm object-contain"
                    />
                  ) : (
                    <p className="px-6 text-center text-sm text-muted">
                      {isGenerating
                        ? "Drawing your sketch doodle..."
                        : "Click Convert to Sketch Doodle to generate your drawing."}
                    </p>
                  )}
                </div>
              </figure>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle"
              >
                Upload Another
              </button>

              <div className="flex flex-wrap items-center gap-3">
                {sketchDataUrl && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-surface-subtle"
                  >
                    Download PNG
                  </button>
                )}

                <Hover from={{ scale: 1 }} to={{ scale: 1.02 }}>
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={handleConvert}
                    className="rounded-control bg-action-primary px-6 py-2.5 text-sm font-semibold text-action-primary-text transition-colors duration-[var(--duration-fast)] ease-entrance hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isGenerating
                      ? "Generating Sketch..."
                      : sketchDataUrl
                        ? "Regenerate Sketch"
                        : "Convert to Sketch Doodle"}
                  </button>
                </Hover>
              </div>
            </div>
          </div>
        )}
      </Inview>
    </div>
  );
};

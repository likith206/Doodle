import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { z } from "zod";
import { getServerEnv } from "@/env";
import { ApiError, handle } from "@/lib/api";

export const runtime = "nodejs";

const execFileAsync = promisify(execFile);

const MAX_BYTES = 10 * 1024 * 1024;
const INFERENCE_TIMEOUT_MS = 120_000;

const sketchSchema = z.object({
  imageDataUrl: z
    .string()
    .min(1, "Image data is required.")
    .refine(
      (val) => /^data:image\/(png|jpeg|jpg|webp);base64,/.test(val),
      "Only PNG, JPG, JPEG, or WEBP images are supported.",
    ),
});

interface InferenceResult {
  modelType?: "custom" | "ensemble" | "pretrained";
}

const remoteSketchSchema = z.object({
  sketchDataUrl: z.string().startsWith("data:image/png;base64,"),
  provider: z.string().optional(),
});

function resolveProviderLabel(modelType?: InferenceResult["modelType"]): string {
  if (modelType === "custom") return "Local Custom Model (Trained)";
  if (modelType === "ensemble") return "Local Anime2Sketch + Lineart AI";
  return "Local PyTorch Doodle AI";
}

function parseInferenceStdout(stdout: string): InferenceResult {
  const lines = stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const lastLine = lines.at(-1);
  if (!lastLine) return {};
  try {
    return JSON.parse(lastLine) as InferenceResult;
  } catch {
    return {};
  }
}

async function generateLocalDoodle(inputBuffer: Buffer): Promise<{
  sketchDataUrl: string;
  provider: string;
}> {
  const scriptPath = path.join(process.cwd(), "ml", "infer_doodle.py");
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "doodle-infer-"));
  const inputPath = path.join(tmpDir, "input.png");
  const outputPath = path.join(tmpDir, "output.png");

  try {
    await sharp(inputBuffer).rotate().png().toFile(inputPath);

    const { stdout } = await execFileAsync(
      "python",
      [scriptPath, "--input", inputPath, "--output", outputPath],
      {
        cwd: process.cwd(),
        timeout: INFERENCE_TIMEOUT_MS,
        windowsHide: true,
      },
    );

    const outBuffer = await readFile(outputPath);
    const meta = parseInferenceStdout(stdout);
    const provider = resolveProviderLabel(meta.modelType);

    return {
      sketchDataUrl: `data:image/png;base64,${outBuffer.toString("base64")}`,
      provider,
    };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const message =
      err instanceof Error ? err.message : "Local doodle model failed.";
    throw new ApiError(500, "local_inference_failed", message);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

async function generateRemoteDoodle(
  imageDataUrl: string,
  endpoint: string,
  apiKey: string,
): Promise<{ sketchDataUrl: string; provider: string }> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ imageDataUrl }),
    signal: AbortSignal.timeout(INFERENCE_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new ApiError(
      502,
      "inference_upstream_error",
      "The sketch inference service failed.",
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new ApiError(
      502,
      "invalid_inference_response",
      "The sketch inference service returned an invalid response.",
    );
  }

  const result = remoteSketchSchema.safeParse(payload);
  if (!result.success) {
    throw new ApiError(
      502,
      "invalid_inference_response",
      "The sketch inference service returned an invalid response.",
    );
  }

  return {
    sketchDataUrl: result.data.sketchDataUrl,
    provider: result.data.provider ?? "Python Doodle AI",
  };
}

export const POST = handle(async (req) => {
  const { imageDataUrl } = sketchSchema.parse(await req.json());

  const headerMatch = imageDataUrl.match(
    /^data:image\/[a-zA-Z+]+;base64,(.+)$/,
  );
  if (!headerMatch?.[1]) {
    throw new ApiError(400, "invalid_image", "Malformed image payload.");
  }

  const inputBuffer = Buffer.from(headerMatch[1], "base64");
  if (inputBuffer.byteLength > MAX_BYTES) {
    throw new ApiError(413, "file_too_large", "Image must be 10 MB or less.");
  }

  const { SKETCH_API_URL, SKETCH_API_KEY, VERCEL_ENV } = getServerEnv();
  if (SKETCH_API_URL || SKETCH_API_KEY) {
    if (!SKETCH_API_URL || !SKETCH_API_KEY) {
      throw new ApiError(
        503,
        "inference_not_configured",
        "Sketch inference is not configured.",
      );
    }
    return await generateRemoteDoodle(
      imageDataUrl,
      SKETCH_API_URL,
      SKETCH_API_KEY,
    );
  }

  if (VERCEL_ENV) {
    throw new ApiError(
      503,
      "inference_not_configured",
      "Sketch inference is not configured.",
    );
  }

  return await generateLocalDoodle(inputBuffer);
});

import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { z } from "zod";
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
  ok?: boolean;
  modelType?: "custom" | "ensemble" | "pretrained";
}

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

  return await generateLocalDoodle(inputBuffer);
});

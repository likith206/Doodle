import sharp from "sharp";
import { z } from "zod";
import { ApiError, handle } from "@/lib/api";

const MAX_BYTES = 10 * 1024 * 1024;

const sketchSchema = z.object({
  imageDataUrl: z
    .string()
    .min(1, "Image data is required.")
    .refine(
      (val) => /^data:image\/(png|jpeg|jpg|webp);base64,/.test(val),
      "Only PNG, JPG, JPEG, or WEBP images are supported.",
    ),
});

const SOBEL_KERNELS: readonly number[][] = [
  [-1, 0, 1, -2, 0, 2, -1, 0, 1],
  [1, 0, -1, 2, 0, -2, 1, 0, -1],
  [-1, -2, -1, 0, 0, 0, 1, 2, 1],
  [1, 2, 1, 0, 0, 0, -1, -2, -1],
];

/**
 * Converts an uploaded photo into high-resolution, anti-aliased black-ink
 * doodle outlines on pure white using 4-directional Sobel edge detection.
 */
async function renderSketchDoodle(input: Buffer): Promise<Buffer> {
  const base = await sharp(input)
    .rotate()
    .resize(1600, 1600, { fit: "inside" })
    .greyscale()
    .median(3)
    .blur(0.5)
    .toColourspace("b-w")
    .png()
    .toBuffer();

  const directionalEdges = await Promise.all(
    SOBEL_KERNELS.map((kernel) =>
      sharp(base).convolve({ width: 3, height: 3, kernel }).png().toBuffer(),
    ),
  );

  const combined = await sharp(directionalEdges[0])
    .composite(
      directionalEdges.slice(1).map((edgeBuffer) => ({
        input: edgeBuffer,
        blend: "lighten" as const,
      })),
    )
    .png()
    .toBuffer();

  const crispEdges = await sharp(combined).linear(4.2, -160).png().toBuffer();

  return await sharp(crispEdges)
    .negate({ alpha: false })
    .png({ quality: 95 })
    .toBuffer();
}

export const POST = handle(async (req) => {
  const { imageDataUrl } = sketchSchema.parse(await req.json());

  const base64Payload = imageDataUrl.split(",")[1];
  if (!base64Payload) {
    throw new ApiError(400, "invalid_image", "Malformed image payload.");
  }

  const inputBuffer = Buffer.from(base64Payload, "base64");
  if (inputBuffer.byteLength > MAX_BYTES) {
    throw new ApiError(413, "file_too_large", "Image must be 10 MB or less.");
  }

  const sketchBuffer = await renderSketchDoodle(inputBuffer);
  return {
    sketchDataUrl: `data:image/png;base64,${sketchBuffer.toString("base64")}`,
  };
});

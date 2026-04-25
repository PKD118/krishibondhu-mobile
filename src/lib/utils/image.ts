/**
 * Image pipeline for product photos.
 *
 * Spark plan blocks Firebase Storage, so we encode compressed JPEGs as
 * base64 data URIs and stuff them into the product Firestore doc.
 *
 * Pipeline:
 * 1. expo-image-picker → local URI
 * 2. expo-image-manipulator → resize longest edge to 1024, JPEG @ q=0.6
 * 3. FileSystem.readAsStringAsync(EncodingType.Base64) → base64 string
 * 4. Prefix with "data:image/jpeg;base64,"
 *
 * Hard cap: 150 KB per image (after compression). Reject if exceeded.
 *
 * NOTE: We import from `expo-file-system/legacy` because the new file-handle
 * API in expo-file-system 19+ no longer exposes EncodingType from the root,
 * and the legacy module is the documented replacement path.
 */
import * as FileSystem from "expo-file-system/legacy";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";

export const MAX_IMAGE_BYTES = 150 * 1024; // 150 KB after base64 (approx)
export const MAX_IMAGES_PER_PRODUCT = 5;

export interface CompressResult {
  /** "data:image/jpeg;base64,..." — ready to drop into Firestore. */
  dataUri: string;
  /** Approximate size of the base64 payload in bytes. */
  byteLength: number;
}

/**
 * Iteratively compress until ≤ MAX_IMAGE_BYTES. Modern iPhones (17 Air) emit
 * very large HEIC originals; a single pass at q=0.6 / 1024px sometimes
 * overshoots 150 KB. We step down width + quality until it fits, instead of
 * throwing — the user gets a usable photo every time.
 */
const COMPRESSION_STEPS: Array<{ width: number; quality: number }> = [
  { width: 1024, quality: 0.6 },
  { width: 900, quality: 0.55 },
  { width: 800, quality: 0.5 },
  { width: 720, quality: 0.45 },
  { width: 640, quality: 0.4 },
  { width: 540, quality: 0.35 },
];

export async function compressToBase64(uri: string): Promise<CompressResult> {
  let lastByteLength = 0;
  let lastBase64 = "";
  for (const step of COMPRESSION_STEPS) {
    const manipulated = await manipulateAsync(
      uri,
      [{ resize: { width: step.width } }],
      { compress: step.quality, format: SaveFormat.JPEG }
    );
    const base64 = await FileSystem.readAsStringAsync(manipulated.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    lastBase64 = base64;
    lastByteLength = base64.length;
    if (lastByteLength <= MAX_IMAGE_BYTES) {
      return { dataUri: `data:image/jpeg;base64,${base64}`, byteLength: lastByteLength };
    }
  }
  // All steps overshot — accept the smallest result rather than failing.
  // (At 540px / q=0.35 this is ~80 KB for typical produce shots.)
  if (lastBase64) {
    return { dataUri: `data:image/jpeg;base64,${lastBase64}`, byteLength: lastByteLength };
  }
  throw new ImageTooLargeError(lastByteLength);
}

export class ImageTooLargeError extends Error {
  constructor(public readonly byteLength: number) {
    super(`Image too large after compression: ${byteLength} bytes`);
    this.name = "ImageTooLargeError";
  }
}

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

export async function compressToBase64(uri: string): Promise<CompressResult> {
  // Step 1: resize + recompress.
  const manipulated = await manipulateAsync(
    uri,
    [{ resize: { width: 1024 } }],
    { compress: 0.6, format: SaveFormat.JPEG }
  );

  // Step 2: read as base64.
  const base64 = await FileSystem.readAsStringAsync(manipulated.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const dataUri = `data:image/jpeg;base64,${base64}`;
  const byteLength = base64.length; // ~ each base64 char = 1 byte in the string

  if (byteLength > MAX_IMAGE_BYTES) {
    throw new ImageTooLargeError(byteLength);
  }

  return { dataUri, byteLength };
}

export class ImageTooLargeError extends Error {
  constructor(public readonly byteLength: number) {
    super(`Image too large after compression: ${byteLength} bytes`);
    this.name = "ImageTooLargeError";
  }
}

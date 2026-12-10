export const MAX_SIDE = 1600;

export function fitSize(w: number, h: number, max = MAX_SIDE): { w: number; h: number } {
  const long = Math.max(w, h);
  if (long <= max) return { w, h };
  const k = max / long;
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

export async function loadImage(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Older iOS Safari rejects the option value itself: retry once with the default.
    try {
      return await createImageBitmap(file);
    } catch {
      throw new Error('Could not read that image');
    }
  }
}

/** Crop in source pixels, downscale to MAX_SIDE, encode as lossless PNG (keeps QR edges sharp). */
export async function cropToBlob(
  src: ImageBitmap,
  rect: { x: number; y: number; w: number; h: number },
): Promise<Blob> {
  const x = Math.min(Math.max(0, Math.round(rect.x)), src.width - 1);
  const y = Math.min(Math.max(0, Math.round(rect.y)), src.height - 1);
  const sw = Math.max(1, Math.min(Math.round(rect.w), src.width - x));
  const sh = Math.max(1, Math.min(Math.round(rect.h), src.height - y));
  const { w, h } = fitSize(sw, sh);

  const canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) throw new Error('Could not crop that image');
  if (w < sw) ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, x, y, sw, sh, 0, 0, w, h);

  const blob =
    canvas instanceof HTMLCanvasElement
      ? await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'))
      : await canvas.convertToBlob({ type: 'image/png' });
  if (!blob) throw new Error('Could not crop that image');
  return blob;
}

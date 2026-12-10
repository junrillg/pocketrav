/** Crop-box maths in SOURCE pixels (the bitmap's own size), so a resize or rotation never invalidates it. */
export interface Box { x: number; y: number; w: number; h: number }
export interface Size { w: number; h: number }
export type Handle = 'move' | 'nw' | 'ne' | 'sw' | 'se';

/** Smallest crop edge, in source pixels. */
export const MIN_CROP = 40;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export const fullBox = (s: Size): Box => ({ x: 0, y: 0, w: s.w, h: s.h });

/** Fit an image into an area (may upscale small images): display px per source px. */
export function fitScale(image: Size, area: Size): number {
  return Math.min(area.w / image.w, area.h / image.h);
}

/**
 * Apply a drag of (dx, dy) source pixels to `box`, measured from where the drag started.
 * 'move' slides the box inside `bounds`; a corner handle moves that corner and keeps the
 * opposite corner fixed. The box never leaves `bounds` or shrinks below `min`
 * (or the image itself, if that is smaller).
 */
export function dragBox(box: Box, handle: Handle, dx: number, dy: number, bounds: Size, min = MIN_CROP): Box {
  if (handle === 'move') {
    return { ...box, x: clamp(box.x + dx, 0, bounds.w - box.w), y: clamp(box.y + dy, 0, bounds.h - box.h) };
  }
  const minW = Math.min(min, bounds.w);
  const minH = Math.min(min, bounds.h);
  let l = box.x;
  let r = box.x + box.w;
  let t = box.y;
  let b = box.y + box.h;
  if (handle === 'nw' || handle === 'sw') l = clamp(l + dx, 0, r - minW);
  else r = clamp(r + dx, l + minW, bounds.w);
  if (handle === 'nw' || handle === 'ne') t = clamp(t + dy, 0, b - minH);
  else b = clamp(b + dy, t + minH, bounds.h);
  return { x: l, y: t, w: r - l, h: b - t };
}

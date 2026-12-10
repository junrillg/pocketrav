import { describe, expect, it } from 'vitest';
import { dragBox, fitScale, fullBox, MIN_CROP } from './cropRect';

const bounds = { w: 1000, h: 2000 };
const box = { x: 100, y: 200, w: 300, h: 400 };

describe('fullBox / fitScale', () => {
  it('starts covering the whole image', () => expect(fullBox(bounds)).toEqual({ x: 0, y: 0, w: 1000, h: 2000 }));
  it('fits by the tighter side', () => expect(fitScale({ w: 1000, h: 2000 }, { w: 400, h: 400 })).toBe(0.2));
});

describe('dragBox move', () => {
  it('slides by the delta', () => expect(dragBox(box, 'move', 50, -20, bounds)).toEqual({ x: 150, y: 180, w: 300, h: 400 }));
  it('stops at every edge without resizing', () => {
    expect(dragBox(box, 'move', -999, -999, bounds)).toEqual({ x: 0, y: 0, w: 300, h: 400 });
    expect(dragBox(box, 'move', 9999, 9999, bounds)).toEqual({ x: 700, y: 1600, w: 300, h: 400 });
  });
});

describe('dragBox corners', () => {
  it('se grows right and down, nw corner fixed', () =>
    expect(dragBox(box, 'se', 10, 20, bounds)).toEqual({ x: 100, y: 200, w: 310, h: 420 }));
  it('nw moves the origin, se corner fixed', () =>
    expect(dragBox(box, 'nw', 10, 20, bounds)).toEqual({ x: 110, y: 220, w: 290, h: 380 }));
  it('ne moves top and right', () =>
    expect(dragBox(box, 'ne', 10, -50, bounds)).toEqual({ x: 100, y: 150, w: 310, h: 450 }));
  it('sw moves left and bottom', () =>
    expect(dragBox(box, 'sw', -50, 10, bounds)).toEqual({ x: 50, y: 200, w: 350, h: 410 }));
  it('clamps to the image', () => {
    expect(dragBox(box, 'nw', -9999, -9999, bounds)).toEqual({ x: 0, y: 0, w: 400, h: 600 });
    expect(dragBox(box, 'se', 9999, 9999, bounds)).toEqual({ x: 100, y: 200, w: 900, h: 1800 });
  });
  it('never shrinks below the minimum, even dragged past the opposite corner', () => {
    expect(dragBox(box, 'se', -9999, -9999, bounds)).toEqual({ x: 100, y: 200, w: MIN_CROP, h: MIN_CROP });
    expect(dragBox(box, 'nw', 9999, 9999, bounds)).toEqual({ x: 360, y: 560, w: MIN_CROP, h: MIN_CROP });
  });
  it('uses the image size as the minimum when the image is smaller', () =>
    expect(dragBox({ x: 0, y: 0, w: 20, h: 30 }, 'se', -99, -99, { w: 20, h: 30 })).toEqual({ x: 0, y: 0, w: 20, h: 30 }));
});

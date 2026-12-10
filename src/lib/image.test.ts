import { describe, expect, it } from 'vitest';
import { fitSize, loadImage } from './image';

describe('fitSize', () => {
  it('does not upscale', () => expect(fitSize(800, 600)).toEqual({ w: 800, h: 600 }));
  it('scales portrait to the max height', () => expect(fitSize(1290, 2796)).toEqual({ w: 738, h: 1600 }));
  it('scales landscape to the max width', () => expect(fitSize(3000, 1000)).toEqual({ w: 1600, h: 533 }));
  it('never returns a side below 1', () => expect(fitSize(1, 5000)).toEqual({ w: 1, h: 1600 }));
});

describe('loadImage', () => {
  it('rejects with a friendly message when the file cannot be decoded', async () => {
    await expect(loadImage(new Blob(['nope']))).rejects.toThrow('Could not read that image');
  });
});

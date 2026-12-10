<script lang="ts">
  import { cropToBlob } from '../lib/image';
  import { dragBox, fitScale, fullBox, type Box, type Handle } from '../lib/cropRect';

  let { bitmap, onCrop, onCancel }: {
    bitmap: ImageBitmap;
    onCrop: (blob: Blob) => void;
    onCancel: () => void;
  } = $props();

  // The box lives in source pixels; the screen only scales it (see dragBox).
  // svelte-ignore state_referenced_locally
  let box = $state<Box>(fullBox({ w: bitmap.width, h: bitmap.height }));
  let areaW = $state(0);
  let areaH = $state(0);
  let canvas = $state<HTMLCanvasElement>();
  let busy = $state(false);
  let error = $state('');

  // Display px per source px, so the image fits the space between the hint and the buttons.
  const scale = $derived(fitScale({ w: bitmap.width, h: bitmap.height }, { w: areaW, h: areaH }));

  // Draw at display size, not bitmap size: iOS Safari caps a canvas at ~16.7M px, and a 24MP photo would
  // render blank. Cropping reads the bitmap itself, so this only affects what is shown.
  const MAX_CANVAS_SIDE = 2800;
  $effect(() => {
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !(scale > 0)) return;
    const k = Math.min(scale * (window.devicePixelRatio || 1), 1); // never upscale past the bitmap
    const w = Math.max(1, Math.min(Math.round(bitmap.width * k), MAX_CANVAS_SIDE));
    const h = Math.max(1, Math.min(Math.round(bitmap.height * k), MAX_CANVAS_SIDE));
    canvas.width = w;
    canvas.height = h;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
  });

  let drag: { handle: Handle; pointerId: number; x: number; y: number; box: Box } | null = null;

  function down(e: PointerEvent) {
    const handle = ((e.target as HTMLElement).dataset.handle as Handle | undefined) ?? 'move';
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag = { handle, pointerId: e.pointerId, x: e.clientX, y: e.clientY, box };
  }

  function move(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.pointerId || !(scale > 0)) return;
    const dx = (e.clientX - drag.x) / scale;
    const dy = (e.clientY - drag.y) / scale;
    box = dragBox(drag.box, drag.handle, dx, dy, { w: bitmap.width, h: bitmap.height });
  }

  function up(e: PointerEvent) {
    if (drag?.pointerId === e.pointerId) drag = null;
  }

  async function use() {
    busy = true;
    error = '';
    try {
      onCrop(await cropToBlob(bitmap, box));
    } catch (e) {
      error = e instanceof Error ? e.message : 'Could not crop that image';
      busy = false;
    }
  }
</script>

<div class="cropper">
  <p class="hint">Drag the corners so the box fits just the QR code.</p>

  <div class="stage">
    <div class="area" bind:clientWidth={areaW} bind:clientHeight={areaH}>
      {#if scale > 0}
        <div class="frame" style:width="{bitmap.width * scale}px" style:height="{bitmap.height * scale}px">
          <canvas bind:this={canvas}></canvas>
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="box"
            style:left="{box.x * scale}px"
            style:top="{box.y * scale}px"
            style:width="{box.w * scale}px"
            style:height="{box.h * scale}px"
            onpointerdown={down}
            onpointermove={move}
            onpointerup={up}
            onpointercancel={up}
          >
            <span class="handle nw" data-handle="nw"></span>
            <span class="handle ne" data-handle="ne"></span>
            <span class="handle sw" data-handle="sw"></span>
            <span class="handle se" data-handle="se"></span>
          </div>
        </div>
      {/if}
    </div>
  </div>

  {#if error}<p class="error" role="alert">{error}</p>{/if}

  <div class="actions">
    <button class="secondary" onclick={onCancel} disabled={busy}>Cancel</button>
    <button class="primary" onclick={use} disabled={busy}>Use this crop</button>
  </div>
</div>

<style>
  .cropper {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    background: var(--color-bg);
    padding:
      calc(var(--safe-top) + var(--space-4))
      calc(var(--safe-right) + var(--space-4))
      calc(var(--safe-bottom) + var(--space-4))
      calc(var(--safe-left) + var(--space-4));
  }
  .hint {
    color: var(--color-ink-muted);
  }
  .error {
    color: var(--color-danger);
    font-weight: var(--weight-medium);
  }
  /* Padding leaves room for corner handles that stick out past the image edge. */
  .stage {
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    padding: calc(var(--tap-min) / 2);
    overflow: hidden; /* clips the dimming shadow below */
  }
  .area {
    flex: 1;
    min-width: 0;
    display: grid;
    place-items: center;
    touch-action: none; /* iOS must not scroll or zoom while dragging */
  }
  .frame {
    position: relative;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .box {
    position: absolute;
    touch-action: none;
    cursor: move;
    box-shadow:
      var(--focus-ring),
      0 0 0 100vmax color-mix(in srgb, var(--color-ink) 55%, transparent);
  }
  .handle {
    position: absolute;
    width: var(--tap-min);
    height: var(--tap-min);
    display: grid;
    place-items: center;
    touch-action: none;
  }
  .handle::after {
    content: '';
    width: var(--space-4);
    height: var(--space-4);
    border-radius: var(--radius-pill);
    background: var(--color-accent);
    border: var(--space-1) solid var(--color-surface);
  }
  .nw { left: calc(var(--tap-min) / -2); top: calc(var(--tap-min) / -2); }
  .ne { right: calc(var(--tap-min) / -2); top: calc(var(--tap-min) / -2); }
  .sw { left: calc(var(--tap-min) / -2); bottom: calc(var(--tap-min) / -2); }
  .se { right: calc(var(--tap-min) / -2); bottom: calc(var(--tap-min) / -2); }
  .actions {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: var(--space-3);
  }
  .actions button {
    min-height: var(--tap-primary);
    border-radius: var(--radius-md);
    font-weight: var(--weight-bold);
    text-align: center;
  }
  .actions button:disabled {
    opacity: 0.5;
  }
  .primary {
    border: 0;
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .primary:active {
    filter: brightness(0.85);
  }
  .secondary {
    border: 1px solid var(--color-border-strong);
    background: var(--color-surface);
  }
  .secondary:active {
    background: var(--color-pressed);
  }
</style>

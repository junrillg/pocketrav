<script lang="ts">
  import { ICONS } from '../lib/icons';
  import type { ResolvedProvider } from '../lib/providers';

  /** Decorative: the provider name is always shown or labelled next to it. */
  let { info, size = 'md' }: { info: ResolvedProvider; size?: 'sm' | 'md' } = $props();

  const Icon = $derived(info.kind === 'icon' ? ICONS[info.icon] : undefined);
</script>

<span
  class="tile {size}"
  class:neutral={!info.bg}
  style:--tile-bg={info.bg}
  style:--tile-fg={info.fg}
  aria-hidden="true"
>
  {#if info.kind === 'brand'}
    {info.mark}
  {:else if Icon}
    <Icon strokeWidth={2} />
  {/if}
</span>

<style>
  .tile {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: var(--tile-md);
    height: var(--tile-md);
    border-radius: var(--tile-radius);
    background: var(--tile-bg);
    color: var(--tile-fg);
    font-size: var(--text-sm);
    font-weight: var(--weight-bold);
    letter-spacing: -0.01em;
    line-height: 1;
    box-shadow: var(--tile-edge);
  }
  .tile :global(svg) {
    width: 58%;
    height: 58%;
  }
  .sm {
    width: var(--tile-sm);
    height: var(--tile-sm);
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
  }
  .neutral {
    background: var(--color-pressed);
    color: var(--color-ink-muted);
    box-shadow: none;
  }
</style>

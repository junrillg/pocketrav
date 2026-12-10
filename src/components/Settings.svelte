<script lang="ts">
  import { onMount } from 'svelte';
  import { deleteAll, deletePast } from '../lib/storage';
  import { todayISO } from '../lib/dates';

  let { onClose, onChanged }: { onClose: () => void; onChanged: () => void } = $props();

  let used = $state<string>();
  let persisted = $state<boolean>();
  let notice = $state('');
  let error = $state('');
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

  async function readStorage() {
    const usage = (await navigator.storage?.estimate?.())?.usage;
    used = usage === undefined ? undefined : `${(usage / 1_000_000).toFixed(1)} MB used`;
    persisted = (await navigator.storage?.persisted?.()) ?? false;
  }

  onMount(() => {
    readStorage().catch(() => {}); // storage info is optional: hide it if the browser refuses
  });

  async function run(action: () => Promise<string>) {
    notice = '';
    error = '';
    try {
      notice = await action();
      onChanged();
      readStorage().catch(() => {});
    } catch {
      error = 'Could not change your tickets. Try again.';
    }
  }

  function clearPast() {
    if (!confirm('Remove all past tickets from this phone?')) return;
    return run(async () => {
      const n = await deletePast(todayISO());
      return n === 0 ? 'No past tickets' : `Removed ${n} ${n === 1 ? 'ticket' : 'tickets'}`;
    });
  }

  function removeAll() {
    if (!confirm('Delete ALL tickets from this phone? This cannot be undone.')) return;
    return run(async () => {
      await deleteAll();
      return 'All tickets deleted';
    });
  }
</script>

<div class="app-shell">
  <header>
    <h1>Settings</h1>
    <button class="plain" onclick={onClose}>Done</button>
  </header>

  {#if notice}<p class="notice" role="status">{notice}</p>{/if}
  {#if error}<p class="error" role="alert">{error}</p>{/if}

  <section>
    <h2>Tickets</h2>
    <button class="secondary" onclick={clearPast}>Clear past tickets</button>
    <button class="danger" onclick={removeAll}>Delete all tickets</button>
  </section>

  <section>
    <h2>Storage</h2>
    {#if used}<p>{used}</p>{/if}
    {#if persisted}
      <p>Saved permanently on this phone</p>
    {:else if persisted === false && !standalone}
      <p>iOS may clear data if storage runs low — add Pocketrav to your Home Screen</p>
    {/if}
    <p class="muted">Deleting the app from your Home Screen removes all its data.</p>
  </section>
</div>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }
  h1 {
    font-size: var(--text-2xl);
    font-weight: var(--weight-bold);
  }
  h2 {
    font-size: var(--text-xl);
    font-weight: var(--weight-bold);
    margin: var(--space-5) 0 var(--space-2);
  }
  section {
    display: grid;
    gap: var(--space-3);
  }
  p {
    margin: 0;
  }
  .muted {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
  .notice {
    padding: var(--space-3) var(--space-4);
    background: var(--color-today-soft);
    border-radius: var(--radius-md);
    font-weight: var(--weight-medium);
  }
  .error {
    padding: var(--space-3) var(--space-4);
    background: var(--color-danger-soft);
    color: var(--color-danger);
    border-radius: var(--radius-md);
    font-weight: var(--weight-medium);
  }
  button {
    border: 0;
    background: none;
  }
  .plain {
    min-height: var(--tap-min);
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    color: var(--color-accent);
    font-weight: var(--weight-medium);
  }
  .plain:active {
    background: var(--color-pressed);
  }
  .secondary,
  .danger {
    min-height: var(--tap-primary);
    padding: 0 var(--space-5);
    border-radius: var(--radius-md);
    font-weight: var(--weight-bold);
    text-align: center;
  }
  .secondary {
    border: 1px solid var(--color-border-strong);
    color: var(--color-ink);
  }
  .secondary:active {
    background: var(--color-pressed);
  }
  .danger {
    background: var(--color-danger);
    color: var(--color-on-danger);
  }
  .danger:active {
    filter: brightness(0.85);
  }
  button:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }
</style>

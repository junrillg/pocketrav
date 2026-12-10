<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import Cropper from './Cropper.svelte';
  import { deleteTicket, getTicket, saveTicket } from '../lib/storage';
  import { newId, PROVIDERS, validateTicket } from '../lib/ticket';
  import { loadImage } from '../lib/image';
  import type { Ticket } from '../lib/types';

  let { id, onDone }: { id?: string; onDone: () => void } = $props();

  interface CodeRow { id: string; label: string; image: Blob; url: string }

  // The form only reads `id` once: App re-mounts it per screen.
  // svelte-ignore state_referenced_locally
  const editing = id !== undefined;
  let loaded = $state(!editing);
  let notFound = $state(false);
  let loadFailed = $state(false);
  let createdAt = Date.now();

  let title = $state('');
  let provider = $state('');
  let startDate = $state('');
  let endDate = $state('');
  let time = $state('');
  let link = $state('');
  let note = $state('');
  let rows = $state<CodeRow[]>([]);

  let errors = $state<string[]>([]);
  let codeError = $state('');
  let saving = $state(false);
  // The picked screenshot, while the cropper is open. Closed after crop, cancel or leaving.
  let pending = $state.raw<ImageBitmap | null>(null);
  let fileInput = $state<HTMLInputElement>();

  const toRow = (image: Blob, label = ''): CodeRow => ({
    id: newId(), label, image, url: URL.createObjectURL(image),
  });

  onMount(async () => {
    if (id === undefined) return;
    let t: Ticket | undefined;
    try {
      t = await getTicket(id);
    } catch {
      loadFailed = true;
      loaded = true;
      return;
    }
    if (t) {
      createdAt = t.createdAt;
      title = t.title;
      provider = t.provider;
      startDate = t.startDate;
      endDate = t.endDate ?? '';
      time = t.time ?? '';
      link = t.link ?? '';
      note = t.note ?? '';
      rows = t.codes.map((c) => ({ id: c.id, label: c.label ?? '', image: c.image, url: URL.createObjectURL(c.image) }));
    } else {
      notFound = true;
    }
    loaded = true;
  });

  onDestroy(() => {
    pending?.close();
    for (const r of rows) URL.revokeObjectURL(r.url);
  });

  async function picked(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // so picking the same file again still fires
    if (!file) return;
    codeError = '';
    try {
      pending = await loadImage(file);
    } catch (err) {
      codeError = err instanceof Error ? err.message : 'Could not read that image';
    }
  }

  function closePending() {
    pending?.close();
    pending = null;
  }

  function cropped(blob: Blob) {
    rows.push(toRow(blob));
    closePending();
  }

  function removeRow(i: number) {
    URL.revokeObjectURL(rows[i].url);
    rows.splice(i, 1);
  }

  function swap(i: number, j: number) {
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }

  const opt = (s: string) => s.trim() || undefined;

  async function save() {
    if (saving) return;
    const ticket: Ticket = {
      id: id ?? newId(),
      title: title.trim(),
      provider: provider.trim(),
      startDate,
      endDate: opt(endDate),
      time: opt(time),
      link: opt(link),
      note: opt(note),
      codes: rows.map((r) => ({ id: r.id, label: opt(r.label), image: r.image })),
      createdAt,
    };
    errors = validateTicket(ticket);
    if (errors.length > 0) return;
    saving = true;
    try {
      await saveTicket(ticket);
      onDone();
    } catch {
      errors = ['Could not save. The phone storage may be full.'];
      saving = false;
    }
  }

  async function remove() {
    if (id === undefined || !confirm(`Delete "${title.trim() || 'this ticket'}"? This cannot be undone.`)) return;
    try {
      await deleteTicket(id);
      onDone();
    } catch {
      errors = ['Could not delete. Try again.'];
    }
  }
</script>

<div class="app-shell" inert={pending !== null}>
  <header>
    <h1>{editing ? 'Edit ticket' : 'Add ticket'}</h1>
    <button class="plain" onclick={onDone}>Cancel</button>
  </header>

  {#if loadFailed}
    <p class="error" role="alert">Could not open this ticket. Cancel and try again.</p>
  {:else if notFound}
    <p class="muted">This ticket no longer exists.</p>
  {:else if loaded}
    <form
      novalidate
      onsubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <label class="field">
        <span>Title</span>
        <input type="text" bind:value={title} autocomplete="off" />
      </label>

      <label class="field">
        <span>Provider</span>
        <input type="text" list="providers" bind:value={provider} autocomplete="off" />
        <datalist id="providers">
          {#each PROVIDERS as p (p)}<option value={p}></option>{/each}
        </datalist>
      </label>

      <div class="pair">
        <label class="field">
          <span>Date</span>
          <input type="date" bind:value={startDate} />
        </label>
        <label class="field">
          <span>End date (optional)</span>
          <input type="date" bind:value={endDate} />
        </label>
      </div>

      <label class="field">
        <span>Time (optional)</span>
        <input type="time" bind:value={time} />
      </label>

      <label class="field">
        <span>Booking link (optional)</span>
        <input type="url" bind:value={link} autocomplete="off" autocapitalize="off" />
      </label>

      <label class="field">
        <span>Note (optional)</span>
        <textarea rows="3" bind:value={note}></textarea>
      </label>

      <section class="codes">
        <h2>Codes</h2>
        {#if rows.length > 0}
          <ul>
            {#each rows as r, i (r.id)}
              <li>
                <img src={r.url} alt={`Code ${i + 1}`} />
                <div class="code-side">
                  <input type="text" bind:value={r.label} placeholder="Label (optional)" aria-label={`Label for code ${i + 1}`} />
                  <div class="code-actions">
                    <button type="button" aria-label={`Move code ${i + 1} up`} disabled={i === 0} onclick={() => swap(i, i - 1)}>Up</button>
                    <button type="button" aria-label={`Move code ${i + 1} down`} disabled={i === rows.length - 1} onclick={() => swap(i, i + 1)}>Down</button>
                    <button type="button" class="remove" aria-label={`Remove code ${i + 1}`} onclick={() => removeRow(i)}>Remove</button>
                  </div>
                </div>
              </li>
            {/each}
          </ul>
        {/if}
        <button type="button" class="secondary" onclick={() => fileInput?.click()}>Add code</button>
        <input bind:this={fileInput} type="file" accept="image/*" hidden onchange={picked} />
        {#if codeError}<p class="error" role="alert">{codeError}</p>{/if}
      </section>

      {#if errors.length > 0}
        <ul class="errors" role="alert">
          {#each errors as m (m)}<li>{m}</li>{/each}
        </ul>
      {/if}

      <button type="submit" class="primary" disabled={saving}>Save</button>
      {#if editing}
        <button type="button" class="danger" onclick={remove}>Delete ticket</button>
      {/if}
    </form>
  {/if}
</div>

{#if pending}
  <Cropper bitmap={pending} onCrop={cropped} onCancel={closePending} />
{/if}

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
  }
  .muted {
    color: var(--color-ink-muted);
  }
  form {
    display: grid;
    gap: var(--space-4);
  }
  .field {
    display: grid;
    gap: var(--space-1);
    min-width: 0;
  }
  .field > span {
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    color: var(--color-ink-muted);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-3);
  }
  input[type='text'],
  input[type='date'],
  input[type='time'],
  input[type='url'],
  textarea {
    width: 100%;
    min-height: var(--tap-min);
    padding: var(--space-2) var(--space-3);
    background: var(--color-surface);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    appearance: none;
    -webkit-appearance: none;
  }
  textarea {
    resize: vertical;
  }
  .codes {
    display: grid;
    gap: var(--space-3);
  }
  .codes ul,
  .errors {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--space-2);
  }
  .codes li {
    display: flex;
    gap: var(--space-3);
    padding: var(--space-3);
    background: var(--color-surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-raised);
  }
  .codes img {
    flex: none;
    width: var(--tap-primary);
    height: var(--tap-primary);
    object-fit: contain;
    background: var(--color-qr-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
  }
  .code-side {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: var(--space-2);
  }
  .code-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .code-actions button {
    min-width: var(--tap-min);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background: none;
  }
  .code-actions button:active:not(:disabled) {
    background: var(--color-pressed);
  }
  .code-actions button:disabled {
    opacity: 0.4;
  }
  .code-actions .remove {
    color: var(--color-danger);
    border-color: var(--color-danger);
  }
  .error,
  .errors {
    color: var(--color-danger);
    font-weight: var(--weight-medium);
  }
  .errors {
    padding: var(--space-3) var(--space-4);
    background: var(--color-danger-soft);
    border-radius: var(--radius-md);
  }
  .plain {
    border: 0;
    background: none;
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    color: var(--color-accent);
    font-weight: var(--weight-medium);
  }
  .plain:active {
    background: var(--color-pressed);
  }
  .primary,
  .secondary,
  .danger {
    min-height: var(--tap-primary);
    padding: 0 var(--space-5);
    border-radius: var(--radius-md);
    font-weight: var(--weight-bold);
    text-align: center;
  }
  .primary {
    border: 0;
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .primary:active {
    filter: brightness(0.85);
  }
  .primary:disabled {
    opacity: 0.5;
  }
  .secondary {
    border: 1px solid var(--color-border-strong);
    background: var(--color-surface);
  }
  .secondary:active {
    background: var(--color-pressed);
  }
  .danger {
    border: 1px solid var(--color-danger);
    background: none;
    color: var(--color-danger);
  }
  .danger:active {
    background: var(--color-danger-soft);
  }
</style>

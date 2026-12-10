<script lang="ts">
  import { onMount } from 'svelte';
  import TicketForm from './components/TicketForm.svelte';
  import QrViewer from './components/QrViewer.svelte';
  import TicketList from './components/TicketList.svelte';
  import { listTickets } from './lib/storage';
  import type { Ticket } from './lib/types';

  type View =
    | { name: 'list' }
    | { name: 'form'; id?: string }
    | { name: 'viewer'; id: string }
    | { name: 'settings' };

  let view = $state<View>({ name: 'list' });
  let tickets = $state<Ticket[]>([]);

  async function refresh() {
    tickets = await listTickets();
  }

  function go(next: View) {
    view = next;
    if (next.name === 'list') refresh();
  }

  onMount(() => {
    refresh();
    // A home-screen app can stay open past midnight: reload when it comes back to the front.
    const onVisible = () => {
      if (document.visibilityState === 'visible' && view.name === 'list') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  });
</script>

{#if view.name === 'list'}
  <TicketList
    {tickets}
    onOpen={(id) => go({ name: 'viewer', id })}
    onAdd={() => go({ name: 'form' })}
    onEdit={(id) => go({ name: 'form', id })}
    onSettings={() => go({ name: 'settings' })}
  />
{:else if view.name === 'form'}
  {#key view.id}
    <TicketForm id={view.id} onDone={() => go({ name: 'list' })} />
  {/key}
{:else if view.name === 'viewer'}
  {#key view.id}
    <QrViewer id={view.id} onClose={() => go({ name: 'list' })} />
  {/key}
{:else}
  <!-- Placeholder: Task 10 replaces this with settings. -->
  <main class="app-shell">
    <h1>{view.name}</h1>
    <button onclick={() => go({ name: 'list' })}>Back</button>
  </main>
{/if}

<style>
  h1 {
    font-size: var(--text-2xl);
    font-weight: var(--weight-bold);
  }
</style>

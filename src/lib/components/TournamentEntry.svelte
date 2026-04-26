<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';

  import SavedTournamentList from '$lib/components/SavedTournamentList.svelte';
  import ThemeSelector from '$lib/components/ThemeSelector.svelte';
  import TournamentCreateForm from '$lib/components/TournamentCreateForm.svelte';
  import { tournamentStore } from '$lib/stores/tournament';
  import type { CreateTournamentInput } from '$lib/types/tournament';

  let mode: 'load' | 'new' = 'load';
  const savedStore = tournamentStore.saved;

  onMount(() => {
    tournamentStore.refreshSaved();
  });

  function openTournament(id: string): void {
    goto(`/tournament/${id}`);
  }

  function createTournament(event: CustomEvent<CreateTournamentInput>): void {
    const tournament = tournamentStore.create(event.detail);
    goto(`/tournament/${tournament.id}?entry=new`);
  }

  function deleteTournament(id: string): void {
    tournamentStore.delete(id);
  }
</script>

<section class="entry page-shell">
  <div class="hero">
    <div>
      <span class="pill">SvelteKit + Konva</span>
      <h1>랜덤 토너먼트 브래킷</h1>
      <p class="muted">
        캔버스 위에서 대진표를 직접 렌더링하고, 진행 상태를 로컬에 저장하는 단일 앱입니다.
      </p>
    </div>

    <ThemeSelector />
  </div>

  <div class="mode-select panel">
    <button
      type="button"
      class:selected={mode === 'load'}
      on:click={() => (mode = 'load')}
    >
      저장된 토너먼트 불러오기
    </button>
    <button
      type="button"
      class:selected={mode === 'new'}
      on:click={() => (mode = 'new')}
    >
      새 토너먼트 생성
    </button>
  </div>

  <div class="content-grid">
    {#if mode === 'load'}
      <div class="panel-wrap">
        <SavedTournamentList
          tournaments={$savedStore}
          on:select={(event) => openTournament(event.detail.id)}
          on:delete={(event) => deleteTournament(event.detail.id)}
        />
      </div>
    {:else}
      <TournamentCreateForm on:create={createTournament} />
    {/if}
  </div>
</section>

<style>
  .entry {
    padding: 48px 0 72px;
  }

  .hero {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 18px;
    padding: 16px 0 26px;
  }

  .hero h1 {
    margin: 14px 0 10px;
    font-size: clamp(2.1rem, 4vw, 3.5rem);
    line-height: 1.02;
    letter-spacing: -0.04em;
  }

  .hero p {
    margin: 0;
    max-width: 760px;
    font-size: 1.02rem;
  }

  .mode-select {
    display: inline-grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 8px;
    gap: 8px;
    margin-bottom: 24px;
  }

  .mode-select button {
    min-width: 240px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-soft);
    border-radius: 14px;
    padding: 14px 18px;
  }

  .mode-select button.selected {
    background: rgba(var(--color-secondary-button-rgb), 0.82);
    border-color: var(--line-strong);
    color: var(--text);
  }

  .content-grid {
    display: grid;
    gap: 24px;
  }

  .panel-wrap {
    display: grid;
    gap: 14px;
  }

  @media (max-width: 720px) {
    .entry {
      padding-top: 32px;
    }

    .hero {
      display: grid;
    }

    .mode-select {
      width: 100%;
      grid-template-columns: 1fr;
    }

    .mode-select button {
      min-width: 0;
    }
  }
</style>

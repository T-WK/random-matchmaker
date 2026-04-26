<script lang="ts">
  import ThemeSelector from '$lib/components/ThemeSelector.svelte';
  import type { TournamentRecord } from '$lib/types/tournament';

  export let tournament: TournamentRecord;
  export let onBack: () => void;

  const formatter = new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
</script>

<header class="topbar panel">
  <div class="identity">
    <button type="button" class="ghost-button" on:click={onBack}>목록으로</button>

    <div class="title-wrap">
      <h1>{tournament.name}</h1>
      <p class="muted">
        {tournament.participants.length}명 · {formatter.format(new Date(tournament.updatedAt))}
      </p>
    </div>
  </div>

  <div class="meta">
    <ThemeSelector compact />
    <span class="pill">{tournament.status === 'completed' ? '종료' : '진행중'}</span>
    <span class="pill">{tournament.settings.bracketSize}명 기준</span>
    {#if tournament.settings.includeThirdPlace}
      <span class="pill">3·4위전 포함</span>
    {/if}
  </div>
</header>

<style>
  .topbar {
    padding: 18px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    background:
      linear-gradient(180deg, rgba(var(--color-text-primary-rgb), 0.025), transparent 100%),
      var(--color-header-bg);
  }

  .identity {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
  }

  .title-wrap h1 {
    margin: 0 0 4px;
    font-size: 1.2rem;
    letter-spacing: -0.02em;
  }

  .title-wrap p {
    margin: 0;
  }

  .meta {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
</style>

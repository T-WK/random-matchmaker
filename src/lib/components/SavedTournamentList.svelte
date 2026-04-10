<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  import type { TournamentSummary } from '$lib/types/tournament';

  export let tournaments: TournamentSummary[] = [];

  const dispatch = createEventDispatcher<{
    select: { id: string };
    delete: { id: string };
  }>();

  const formatter = new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  function formatStatus(status: TournamentSummary['status']): string {
    return status === 'completed' ? '종료' : '진행중';
  }
</script>

{#if tournaments.length === 0}
  <div class="empty panel">
    <h3>저장된 토너먼트가 없습니다</h3>
    <p class="muted">새 토너먼트를 생성하면 이 목록에 자동으로 저장됩니다.</p>
  </div>
{:else}
  <div class="list">
    {#each tournaments as tournament (tournament.id)}
      <article class="card panel">
        <div class="card-header">
          <div>
            <h3>{tournament.name}</h3>
            <p class="muted">{formatter.format(new Date(tournament.updatedAt))}</p>
          </div>
          <span class="pill">{formatStatus(tournament.status)}</span>
        </div>

        <div class="meta">
          <span>{tournament.participantCount}명</span>
          <span>{tournament.includeThirdPlace ? '3·4위전 포함' : '단일 우승전'}</span>
        </div>

        <div class="actions">
          <button
            type="button"
            class="primary-button"
            on:click={() => dispatch('select', { id: tournament.id })}
          >
            불러오기
          </button>
          <button
            type="button"
            class="ghost-button"
            on:click={() => dispatch('delete', { id: tournament.id })}
          >
            삭제
          </button>
        </div>
      </article>
    {/each}
  </div>
{/if}

<style>
  .empty {
    padding: 28px;
  }

  .empty h3 {
    margin: 0 0 8px;
    font-size: 1.05rem;
  }

  .empty p {
    margin: 0;
  }

  .list {
    display: grid;
    gap: 16px;
  }

  .card {
    padding: 22px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: flex-start;
  }

  .card-header h3 {
    margin: 0 0 6px;
    font-size: 1.05rem;
  }

  .card-header p {
    margin: 0;
  }

  .meta {
    margin-top: 16px;
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    color: var(--text-soft);
    font-size: 0.94rem;
  }

  .actions {
    display: flex;
    gap: 10px;
    margin-top: 18px;
  }

  .actions button {
    min-width: 112px;
  }
</style>

<script lang="ts">
  import { get } from 'svelte/store';
  import { onDestroy, onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';

  import FloatingQuickMenu from '$lib/components/FloatingQuickMenu.svelte';
  import TopBar from '$lib/components/TopBar.svelte';
  import TournamentCanvas from '$lib/components/TournamentCanvas.svelte';
  import WinnerOverlay from '$lib/components/WinnerOverlay.svelte';
  import { viewportStore } from '$lib/stores/viewport';
  import { tournamentStore } from '$lib/stores/tournament';
  import { getIntroRoundMatchIds } from '$lib/utils/bracketVisibility';
  import { layoutBracket } from '$lib/utils/layoutBracket';

  let tournamentId = '';
  let showWinnerOverlay = false;
  let notFound = false;
  let playIntroOnLoad = false;

  $: tournament = $tournamentStore;
  $: layout = tournament ? layoutBracket(tournament.bracket) : null;
  $: introMatchIds = tournament ? getIntroRoundMatchIds(tournament.bracket) : [];

  function loadTournament(playIntro: boolean): void {
    const loaded = tournamentStore.load(tournamentId);
    notFound = !loaded;

    if (!loaded) {
      return;
    }

    if (playIntro) {
      playIntroOnLoad = true;
      window.history.replaceState({}, '', `/tournament/${tournamentId}`);
    } else {
      playIntroOnLoad = false;
    }
  }

  function handleWinnerSelection(matchId: string, participantId: string): void {
    const wasCompleted = tournament?.status === 'completed';
    const nextTournament = tournamentStore.pickWinner(matchId, participantId);

    if (!wasCompleted && nextTournament?.status === 'completed') {
      showWinnerOverlay = true;
    }
  }

  function handleViewCommit(event: { x: number; y: number; scale: number }): void {
    tournamentStore.updateViewState(event);
  }

  function handleBack(): void {
    goto('/');
  }

  function zoomIn(): void {
    viewportStore.zoomBy(1.12);
  }

  function zoomOut(): void {
    viewportStore.zoomBy(0.9);
  }

  function resetView(): void {
    viewportStore.resetView();
  }

  function fitView(): void {
    if (layout) {
      viewportStore.fit(layout.bounds);
    }
  }

  onMount(() => {
    const currentPage = get(page);
    tournamentId = currentPage.params.id ?? '';
    const shouldPlayIntro = currentPage.url.searchParams.get('entry') === 'new';
    loadTournament(shouldPlayIntro);
  });

  onDestroy(() => {
    viewportStore.resetStore();
  });
</script>

{#if notFound}
  <section class="empty-state page-shell">
    <div class="panel content">
      <h1>토너먼트를 찾을 수 없습니다</h1>
      <p class="muted">저장 목록으로 돌아가서 다른 토너먼트를 선택해 주세요.</p>
      <button type="button" class="primary-button" on:click={handleBack}>목록으로</button>
    </div>
  </section>
{:else if tournament && layout}
  <section class="page-shell tournament-page">
    <TopBar {tournament} onBack={handleBack} />

    <div class="canvas-shell panel">
      <TournamentCanvas
        {tournament}
        {layout}
        {introMatchIds}
        playIntro={playIntroOnLoad}
        onSelectWinner={handleWinnerSelection}
        onViewCommit={handleViewCommit}
      />

      <FloatingQuickMenu
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onReset={resetView}
        onFit={fitView}
      />
    </div>
  </section>

  {#if showWinnerOverlay && tournament.winnerParticipantId}
    <WinnerOverlay
      tournamentName={tournament.name}
      winnerName={tournament.participants.find((item) => item.id === tournament.winnerParticipantId)?.name ??
        '우승자'}
      on:close={() => (showWinnerOverlay = false)}
    />
  {/if}
{/if}

<style>
  .tournament-page {
    padding: 22px 0 28px;
    display: grid;
    gap: 18px;
  }

  .canvas-shell {
    position: relative;
    min-height: calc(100vh - 170px);
    padding: 10px;
  }

  .empty-state {
    min-height: 100vh;
    display: grid;
    place-items: center;
  }

  .empty-state .content {
    width: min(calc(100vw - 32px), 520px);
    padding: 28px;
  }

  .empty-state h1 {
    margin: 0 0 10px;
    font-size: 1.5rem;
  }

  .empty-state p {
    margin: 0 0 18px;
  }
</style>

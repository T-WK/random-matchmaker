<script lang="ts">
  import { get } from 'svelte/store';
  import { onDestroy, onMount } from 'svelte';
  import Konva from 'konva';

  import { buildBracketScene, type BracketScene } from '$lib/konva/BracketRenderer';
  import type { SlotTone } from '$lib/konva/MatchCardNode';
  import { viewportStore } from '$lib/stores/viewport';
  import { themeStore } from '$lib/theme/themeStore';
  import type { ThemePreset } from '$lib/theme/types';
  import type { BracketLayout } from '$lib/types/bracket';
  import type { TournamentRecord, TournamentViewState } from '$lib/types/tournament';

  const INTRO_STEP_MS = 130;
  const INTRO_TWEEN_SECONDS = 0.22;
  const INTRO_OFFSET_Y = 10;

  type SlotPaint = {
    fill: string;
    stroke: string;
    text: string;
    accent: string;
  };

  type KonvaPalette = {
    roundLabel: string;
    cardTitle: string;
    cardFill: string;
    cardActiveFill: string;
    cardStroke: string;
    cardActiveStroke: string;
    connectorActive: string;
    connectorSecondary: string;
    connectorNeutral: string;
    noteText: string;
    hoverStroke: string;
    slots: Record<SlotTone, SlotPaint>;
  };

  export let tournament: TournamentRecord;
  export let layout: BracketLayout;
  export let introMatchIds: string[] = [];
  export let playIntro = false;
  export let onSelectWinner: (matchId: string, participantId: string) => void;
  export let onViewCommit: (viewState: TournamentViewState) => void;

  let container: HTMLDivElement;
  let stage: Konva.Stage | null = null;
  let connectorLayer: Konva.Layer | null = null;
  let cardLayer: Konva.Layer | null = null;
  let textLayer: Konva.Layer | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let unsubscribeViewport = () => {};
  let commitTimer: number | null = null;
  let initializedTournamentId: string | null = null;
  let suppressCommit = true;
  let lastRenderedScene: BracketScene | null = null;
  let lastRenderedThemeId: string | null = null;
  let playedIntroTournamentId: string | null = null;

  const revealTimers = new Set<number>();
  const revealTweens = new Set<Konva.Tween>();
  const cardNodes = new Map<string, Konva.Group>();
  const cardOriginY = new Map<string, number>();
  const connectorNodesBySourceMatch = new Map<string, Konva.Line[]>();

  $: scene = buildBracketScene(tournament.bracket, layout);
  $: activeTheme = $themeStore;

  function hexToRgbChannels(hex: string): string {
    const normalized = hex.replace('#', '');
    const value =
      normalized.length === 3
        ? normalized
            .split('')
            .map((character) => `${character}${character}`)
            .join('')
        : normalized;

    const red = Number.parseInt(value.slice(0, 2), 16);
    const green = Number.parseInt(value.slice(2, 4), 16);
    const blue = Number.parseInt(value.slice(4, 6), 16);

    return `${red}, ${green}, ${blue}`;
  }

  function withAlpha(hex: string, alpha: number): string {
    return `rgba(${hexToRgbChannels(hex)}, ${alpha})`;
  }

  function createKonvaPalette(theme: ThemePreset): KonvaPalette {
    const colors = theme.colors;

    return {
      roundLabel: withAlpha(colors.textPrimary, 0.78),
      cardTitle: withAlpha(colors.textPrimary, 0.7),
      cardFill: colors.bracketCard,
      cardActiveFill: colors.bracketCardActive,
      cardStroke: withAlpha(colors.textPrimary, 0.1),
      cardActiveStroke: withAlpha(colors.winnerAccent, 0.42),
      connectorActive: withAlpha(colors.bracketLine, 0.76),
      connectorSecondary: withAlpha(colors.bracketLine, 0.42),
      connectorNeutral: withAlpha(colors.bracketLine, 0.28),
      noteText: withAlpha(colors.textSecondary, 0.88),
      hoverStroke: withAlpha(colors.primaryButton, 0.64),
      slots: {
        winner: {
          fill: withAlpha(colors.bracketCardActive, 0.74),
          stroke: withAlpha(colors.winnerAccent, 0.5),
          text: colors.textOnAccent,
          accent: colors.winnerAccent
        },
        loser: {
          fill: withAlpha(colors.secondaryButton, 0.46),
          stroke: withAlpha(colors.textSecondary, 0.16),
          text: withAlpha(colors.textSecondary, 0.84),
          accent: withAlpha(colors.textSecondary, 0.24)
        },
        bye: {
          fill: withAlpha(colors.secondaryButton, 0.36),
          stroke: withAlpha(colors.textSecondary, 0.12),
          text: withAlpha(colors.textSecondary, 0.86),
          accent: withAlpha(colors.textSecondary, 0.18)
        },
        empty: {
          fill: withAlpha(colors.secondaryButton, 0.24),
          stroke: withAlpha(colors.textSecondary, 0.08),
          text: withAlpha(colors.textSecondary, 0.68),
          accent: withAlpha(colors.textSecondary, 0.12)
        },
        normal: {
          fill: withAlpha(colors.surfaceBackground, 0.74),
          stroke: withAlpha(colors.textPrimary, 0.1),
          text: colors.textPrimary,
          accent: withAlpha(colors.primaryButton, 0.78)
        }
      }
    };
  }

  function scheduleCommit(): void {
    if (suppressCommit) {
      return;
    }

    if (commitTimer) {
      window.clearTimeout(commitTimer);
    }

    commitTimer = window.setTimeout(() => {
      const state = get(viewportStore);
      onViewCommit({
        x: state.x,
        y: state.y,
        scale: state.scale
      });
    }, 220);
  }

  function syncStageTransform(): void {
    if (!stage) {
      return;
    }

    const viewport = get(viewportStore);
    stage.position({ x: viewport.x, y: viewport.y });
    stage.scale({ x: viewport.scale, y: viewport.scale });
    stage.batchDraw();
  }

  function applyInitialView(forceFit = false): void {
    const viewport = get(viewportStore);
    if (!viewport.width || !viewport.height) {
      return;
    }

    suppressCommit = true;

    if (!forceFit && tournament.viewState) {
      viewportStore.setTransform(tournament.viewState);
    } else {
      viewportStore.fit(layout.bounds);
    }

    window.setTimeout(() => {
      suppressCommit = false;
    }, 0);
  }

  function resetSceneMaps(): void {
    cardNodes.clear();
    cardOriginY.clear();
    connectorNodesBySourceMatch.clear();
  }

  function clearIntroAnimation(): void {
    revealTimers.forEach((timerId) => window.clearTimeout(timerId));
    revealTimers.clear();

    revealTweens.forEach((tween) => tween.destroy());
    revealTweens.clear();
  }

  function registerConnector(matchId: string, line: Konva.Line): void {
    const existing = connectorNodesBySourceMatch.get(matchId) ?? [];
    existing.push(line);
    connectorNodesBySourceMatch.set(matchId, existing);
  }

  function shouldStartIntro(): boolean {
    return playIntro && introMatchIds.length > 0 && playedIntroTournamentId !== tournament.id;
  }

  function setIntroHidden(matchId: string): void {
    const group = cardNodes.get(matchId);
    if (!group) {
      return;
    }

    const originY = cardOriginY.get(matchId) ?? group.y();
    group.opacity(0);
    group.scale({ x: 0.985, y: 0.985 });
    group.y(originY + INTRO_OFFSET_Y);
    group.listening(false);

    const relatedLines = connectorNodesBySourceMatch.get(matchId) ?? [];
    relatedLines.forEach((line) => {
      line.opacity(0);
    });
  }

  function revealMatch(matchId: string): void {
    const group = cardNodes.get(matchId);
    if (!group || !cardLayer) {
      return;
    }

    const originY = cardOriginY.get(matchId) ?? group.y();
    group.listening(true);

    const cardTween = new Konva.Tween({
      node: group,
      duration: INTRO_TWEEN_SECONDS,
      opacity: 1,
      y: originY,
      scaleX: 1,
      scaleY: 1,
      easing: Konva.Easings.EaseOut
    });

    revealTweens.add(cardTween);
    cardTween.play();
    cardLayer.batchDraw();

    const relatedLines = connectorNodesBySourceMatch.get(matchId) ?? [];
    relatedLines.forEach((line) => {
      const lineTween = new Konva.Tween({
        node: line,
        duration: INTRO_TWEEN_SECONDS * 0.9,
        opacity: 1,
        easing: Konva.Easings.EaseOut
      });

      revealTweens.add(lineTween);
      lineTween.play();
    });

    connectorLayer?.batchDraw();
  }

  function startIntroAnimation(): void {
    clearIntroAnimation();

    introMatchIds.forEach((matchId, index) => {
      const timerId = window.setTimeout(() => {
        revealMatch(matchId);

        if (index === introMatchIds.length - 1) {
          playedIntroTournamentId = tournament.id;
        }
      }, index * INTRO_STEP_MS);

      revealTimers.add(timerId);
    });
  }

  function renderScene(currentScene: BracketScene, theme: ThemePreset): void {
    if (!stage || !connectorLayer || !cardLayer || !textLayer) {
      return;
    }

    const palette = createKonvaPalette(theme);
    const labelsLayer = textLayer;
    const linesLayer = connectorLayer;
    const matchesLayer = cardLayer;

    clearIntroAnimation();
    resetSceneMaps();
    linesLayer.destroyChildren();
    matchesLayer.destroyChildren();
    labelsLayer.destroyChildren();

    const introPending = shouldStartIntro();
    const introSet = introPending ? new Set(introMatchIds) : new Set<string>();

    currentScene.roundLabels.forEach((label) => {
      labelsLayer.add(
        new Konva.Text({
          x: label.x - 80,
          y: label.y,
          width: 160,
          align: 'center',
          text: label.text,
          fontFamily: 'Pretendard, Noto Sans KR, sans-serif',
          fontSize: 14,
          fontStyle: 'bold',
          fill: palette.roundLabel
        })
      );
    });

    currentScene.connectors.forEach((connector) => {
      if (connector.hidden) {
        return;
      }

      const line = new Konva.Line({
        points: connector.points,
        stroke:
          connector.tone === 'active'
            ? palette.connectorActive
            : connector.tone === 'secondary'
              ? palette.connectorSecondary
              : palette.connectorNeutral,
        strokeWidth: connector.tone === 'active' ? 2.4 : 1.6,
        dash: connector.dashed ? [6, 6] : undefined,
        lineCap: 'round',
        lineJoin: 'round',
        opacity: introSet.has(connector.fromMatchId) ? 0 : 1
      });

      registerConnector(connector.fromMatchId, line);
      linesLayer.add(line);
    });

    currentScene.cards.forEach((card) => {
      if (card.hidden) {
        return;
      }

      const group = new Konva.Group({
        x: card.x,
        y: introSet.has(card.id) ? card.y + INTRO_OFFSET_Y : card.y,
        opacity: introSet.has(card.id) ? 0 : 1,
        scaleX: introSet.has(card.id) ? 0.985 : 1,
        scaleY: introSet.has(card.id) ? 0.985 : 1
      });

      cardNodes.set(card.id, group);
      cardOriginY.set(card.id, card.y);

      if (card.classification !== 'standard' || card.title.startsWith('매치')) {
        group.add(
          new Konva.Text({
            x: 2,
            y: -20,
            width: card.width - 4,
            text: card.title,
            fontSize: 12,
            fontFamily: 'Pretendard, Noto Sans KR, sans-serif',
            fill: palette.cardTitle
          })
        );
      }

      group.add(
        new Konva.Rect({
          x: 0,
          y: 0,
          width: card.width,
          height: card.height,
          fill: card.completed ? palette.cardActiveFill : palette.cardFill,
          stroke: card.completed ? palette.cardActiveStroke : palette.cardStroke,
          strokeWidth: 1,
          cornerRadius: 18,
          shadowBlur: 24,
          shadowOpacity: 0.12,
          shadowColor: theme.colors.pageBackground
        })
      );

      card.slots.forEach((slot) => {
        const slotGroup = new Konva.Group({
          x: slot.x - card.x,
          y: slot.y - card.y
        });

        const toneMap = palette.slots[slot.tone];

        const slotRect = new Konva.Rect({
          width: slot.width,
          height: slot.height,
          fill: toneMap.fill,
          stroke: toneMap.stroke,
          strokeWidth: 1,
          cornerRadius: 12
        });

        slotGroup.add(slotRect);
        slotGroup.add(
          new Konva.Rect({
            x: 0,
            y: 0,
            width: 4,
            height: slot.height,
            fill: toneMap.accent,
            cornerRadius: [12, 0, 0, 12]
          })
        );
        slotGroup.add(
          new Konva.Text({
            x: 14,
            y: 9,
            width: slot.note ? slot.width - 84 : slot.width - 28,
            text: slot.label,
            fontSize: 14,
            fontFamily: 'Pretendard, Noto Sans KR, sans-serif',
            fill: toneMap.text,
            wrap: 'none',
            ellipsis: true
          })
        );

        if (slot.note) {
          slotGroup.add(
            new Konva.Text({
              x: slot.width - 66,
              y: 11,
              width: 52,
              text: slot.note,
              align: 'right',
              fontSize: 11,
              fontFamily: 'Pretendard, Noto Sans KR, sans-serif',
              fill: palette.noteText
            })
          );
        }

        if (slot.clickable && slot.participantId) {
          slotGroup.on('mouseenter', () => {
            document.body.style.cursor = 'pointer';
            slotRect.stroke(palette.hoverStroke);
            cardLayer?.batchDraw();
          });

          slotGroup.on('mouseleave', () => {
            document.body.style.cursor = 'default';
            slotRect.stroke(toneMap.stroke);
            cardLayer?.batchDraw();
          });

          slotGroup.on('click tap', () => onSelectWinner(slot.matchId, slot.participantId as string));
        }

        group.add(slotGroup);
      });

      if (introSet.has(card.id)) {
        group.listening(false);
        setIntroHidden(card.id);
      }

      matchesLayer.add(group);
    });

    linesLayer.batchDraw();
    matchesLayer.batchDraw();
    labelsLayer.batchDraw();

    if (introPending) {
      startIntroAnimation();
    } else {
      playedIntroTournamentId = tournament.id;
    }
  }

  onMount(() => {
    stage = new Konva.Stage({
      container,
      width: container.clientWidth,
      height: container.clientHeight,
      draggable: true
    });

    connectorLayer = new Konva.Layer({ listening: false });
    cardLayer = new Konva.Layer();
    textLayer = new Konva.Layer({ listening: false });

    stage.add(connectorLayer);
    stage.add(cardLayer);
    stage.add(textLayer);

    viewportStore.setViewportSize(container.clientWidth, container.clientHeight);

    stage.on('dragmove', () => {
      viewportStore.setTransform({
        x: stage?.x() ?? 0,
        y: stage?.y() ?? 0,
        scale: stage?.scaleX() ?? 1
      });
    });

    stage.on('dragend', () => {
      scheduleCommit();
    });

    stage.on('wheel', (event) => {
      event.evt.preventDefault();

      const pointer = stage?.getPointerPosition();
      if (!pointer) {
        return;
      }

      const factor = event.evt.deltaY > 0 ? 0.92 : 1.08;
      viewportStore.zoomAt(pointer, factor);
    });

    resizeObserver = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      const height = entry.contentRect.height;
      stage?.size({ width, height });
      viewportStore.setViewportSize(width, height);

      if (initializedTournamentId === tournament.id && !tournament.viewState) {
        applyInitialView(true);
      }
    });

    resizeObserver.observe(container);

    unsubscribeViewport = viewportStore.subscribe(() => {
      syncStageTransform();
      scheduleCommit();
    });

    return () => {
      clearIntroAnimation();

      if (commitTimer) {
        window.clearTimeout(commitTimer);
      }

      unsubscribeViewport();
      resizeObserver?.disconnect();
      stage?.destroy();
    };
  });

  onDestroy(() => {
    document.body.style.cursor = 'default';
  });

  $: if (stage && (scene !== lastRenderedScene || activeTheme.id !== lastRenderedThemeId)) {
    renderScene(scene, activeTheme);
    lastRenderedScene = scene;
    lastRenderedThemeId = activeTheme.id;

    if (initializedTournamentId !== tournament.id) {
      applyInitialView();
      initializedTournamentId = tournament.id;
    }
  }
</script>

<div bind:this={container} class="canvas-host"></div>

<style>
  .canvas-host {
    width: 100%;
    height: 100%;
    min-height: 640px;
    border-radius: 24px;
    overflow: hidden;
    background:
      linear-gradient(180deg, rgba(var(--color-text-primary-rgb), 0.018), rgba(var(--color-text-primary-rgb), 0) 24%),
      var(--color-canvas-bg);
  }
</style>

import type { BracketLayout, BracketMatchView, LayoutRoundLabel, ResolvedBracket } from '$lib/types/bracket';
import type { SceneConnectorNode } from '$lib/konva/ConnectorLine';
import type { SceneMatchCardNode, SceneSlotNode, SlotTone } from '$lib/konva/MatchCardNode';
import { shouldRenderMatch, sourceSkipsAutoAdvance } from '$lib/utils/bracketVisibility';

export interface BracketScene {
  width: number;
  height: number;
  bounds: BracketLayout['bounds'];
  roundLabels: LayoutRoundLabel[];
  connectors: SceneConnectorNode[];
  cards: SceneMatchCardNode[];
}

function resolveSlotTone(match: BracketMatchView, slotIndex: 0 | 1): SlotTone {
  const slot = match.slots[slotIndex];

  if (slot.state === 'bye') {
    return 'bye';
  }

  if (slot.state === 'empty') {
    return 'empty';
  }

  if (match.winnerSlotIndex === slotIndex) {
    return 'winner';
  }

  if (match.status === 'completed') {
    return 'loser';
  }

  return 'normal';
}

function createSceneSlot(
  bracket: ResolvedBracket,
  match: BracketMatchView,
  layoutSlot: BracketLayout['cards'][string]['slotRects'][number],
  slotIndex: 0 | 1
): SceneSlotNode {
  const slot = match.slots[slotIndex];
  const clickable =
    match.status !== 'empty' &&
    slot.state === 'participant' &&
    match.slots.filter((item) => item.state === 'participant').length === 2;

  return {
    id: `${match.id}-slot-${slotIndex}`,
    x: layoutSlot.x,
    y: layoutSlot.y,
    width: layoutSlot.width,
    height: layoutSlot.height,
    label: slot.label,
    tone: resolveSlotTone(match, slotIndex),
    clickable,
    participantId: slot.participantId,
    matchId: match.id,
    note: sourceSkipsAutoAdvance(bracket, slot.source) ? '부전승' : undefined
  };
}

function createSubtitle(match: BracketMatchView): string | undefined {
  if (match.classification === 'third-place') {
    return '패자전';
  }

  if (match.status === 'completed') {
    return '결과 확정';
  }

  if (match.status === 'ready') {
    return '승자 선택';
  }

  return undefined;
}

export function buildBracketScene(bracket: ResolvedBracket, layout: BracketLayout): BracketScene {
  const cards = Object.values(bracket.matches)
    .filter((match) => shouldRenderMatch(bracket, match.id))
    .map((match) => {
      const card = layout.cards[match.id];

      return {
        id: match.id,
        bracket: match.bracket,
        classification: match.classification,
        x: card.x,
        y: card.y,
        width: card.width,
        height: card.height,
        title: match.label,
        subtitle: createSubtitle(match),
        completed: match.status === 'completed',
        hidden: false,
        slots: [
          createSceneSlot(bracket, match, card.slotRects[0], 0),
          createSceneSlot(bracket, match, card.slotRects[1], 1)
        ]
      } satisfies SceneMatchCardNode;
    })
    .sort((left, right) => {
      if (left.bracket !== right.bracket) {
        return left.bracket === 'main' ? -1 : 1;
      }

      if (left.x !== right.x) {
        return left.x - right.x;
      }

      return left.y - right.y;
    });

  const connectors = layout.connectors.map((connector) => {
    const sourceMatch = bracket.matches[connector.fromMatchId];
    const tone =
      connector.toBracket === 'third-place'
        ? 'secondary'
        : sourceMatch.status === 'completed'
          ? 'active'
          : 'neutral';

    return {
      id: connector.id,
      fromMatchId: connector.fromMatchId,
      toMatchId: connector.toMatchId,
      points: connector.points,
      tone,
      hidden: false,
      dashed: connector.dashed
    } satisfies SceneConnectorNode;
  });

  return {
    width: layout.width,
    height: layout.height,
    bounds: layout.bounds,
    roundLabels: layout.roundLabels,
    connectors,
    cards
  };
}

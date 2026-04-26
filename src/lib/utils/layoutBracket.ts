import type {
  BracketLayout,
  LayoutConnector,
  LayoutMatchCard,
  LayoutRoundLabel,
  MatchSource,
  ResolvedBracket
} from '$lib/types/bracket';
import {
  getVisibleMainRounds,
  resolveRenderedSourceAnchor,
  shouldRenderMatch,
  sourceSkipsAutoAdvance
} from '$lib/utils/bracketVisibility';

const cache = new WeakMap<ResolvedBracket, BracketLayout>();

const CARD_WIDTH = 252;
const CARD_HEIGHT = 98;
const SLOT_HEIGHT = 36;
const SLOT_GAP = 10;
const CARD_INSET = 10;
const COLUMN_MARGIN = 88;
const ROUND_COLUMN_WIDTH = CARD_WIDTH + COLUMN_MARGIN;
const CONNECTOR_CORRIDOR = Math.round(COLUMN_MARGIN * 0.5);
const BASE_STEP = 132;
const LEFT_MARGIN = 72;
const TOP_MARGIN = 116;
const LABEL_Y = 52;
const SEED_STEP = BASE_STEP / 2;
const FIRST_SEED_CENTER_Y = TOP_MARGIN + CARD_HEIGHT / 2 - SEED_STEP / 2;
const THIRD_PLACE_TO_FINAL_GAP = 18;
const THIRD_PLACE_ENTRY_SPINE_GAP = 28;
const THIRD_PLACE_BRANCH_OFFSET = 24;
const THIRD_PLACE_CENTER_BIAS_MIN = 18;
const THIRD_PLACE_CENTER_BIAS_MAX = 72;
const THIRD_PLACE_LABEL_OFFSET = 30;
const AUTO_ADVANCE_ENTRY = Math.max(40, Math.round(COLUMN_MARGIN * 0.72));

function createCard(columnIndex: number, centerY: number, bracket: 'main' | 'third-place'): LayoutMatchCard {
  const x = bracket === 'main' ? LEFT_MARGIN + columnIndex * ROUND_COLUMN_WIDTH : LEFT_MARGIN;

  if (bracket === 'third-place') {
    return {
      id: '',
      roundIndex: columnIndex,
      bracket,
      x,
      y: 0,
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      slotRects: [
        {
          x: x + CARD_INSET,
          y: CARD_INSET,
          width: CARD_WIDTH - CARD_INSET * 2,
          height: SLOT_HEIGHT
        },
        {
          x: x + CARD_INSET,
          y: CARD_INSET + SLOT_HEIGHT + SLOT_GAP,
          width: CARD_WIDTH - CARD_INSET * 2,
          height: SLOT_HEIGHT
        }
      ],
      centerX: x + CARD_WIDTH / 2,
      centerY: CARD_HEIGHT / 2
    };
  }

  const y = centerY - CARD_HEIGHT / 2;

  return {
    id: '',
    roundIndex: columnIndex,
    bracket,
    x,
    y,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    slotRects: [
      {
        x: x + CARD_INSET,
        y: y + CARD_INSET,
        width: CARD_WIDTH - CARD_INSET * 2,
        height: SLOT_HEIGHT
      },
      {
        x: x + CARD_INSET,
        y: y + CARD_INSET + SLOT_HEIGHT + SLOT_GAP,
        width: CARD_WIDTH - CARD_INSET * 2,
        height: SLOT_HEIGHT
      }
    ],
    centerX: x + CARD_WIDTH / 2,
    centerY
  };
}

function createConnector(
  id: string,
  from: LayoutMatchCard,
  to: LayoutMatchCard,
  slotIndex: 0 | 1,
  options: {
    fromBracket: 'main' | 'third-place';
    toBracket: 'main' | 'third-place';
    dashed?: boolean;
    allowHiddenSource?: boolean;
  }
): LayoutConnector {
  const fromX = from.x + from.width;
  const fromY = from.centerY;
  const toY = to.slotRects[slotIndex].y + to.slotRects[slotIndex].height / 2;
  const toX = to.x;
  const horizontalGap = Math.max(0, toX - fromX);
  const corridor = Math.min(CONNECTOR_CORRIDOR, horizontalGap / 2);
  const exitX = fromX + corridor;
  const entryX = toX - corridor;
  const verticalX = fromX + horizontalGap / 2;

  return {
    id,
    fromMatchId: from.id,
    toMatchId: to.id,
    fromBracket: options.fromBracket,
    toBracket: options.toBracket,
    dashed: options.dashed,
    allowHiddenSource: options.allowHiddenSource,
    points: [fromX, fromY, exitX, fromY, verticalX, fromY, verticalX, toY, entryX, toY, toX, toY]
  };
}

function createConnectorFromPoint(
  id: string,
  from: { x: number; y: number },
  to: LayoutMatchCard,
  slotIndex: 0 | 1,
  options: {
    fromMatchId: string;
    fromBracket: 'main' | 'third-place';
    toBracket: 'main' | 'third-place';
    dashed?: boolean;
    allowHiddenSource?: boolean;
  }
): LayoutConnector {
  const toY = to.slotRects[slotIndex].y + to.slotRects[slotIndex].height / 2;
  const toX = to.x;
  const horizontalGap = Math.max(0, toX - from.x);
  const corridor = Math.min(CONNECTOR_CORRIDOR, horizontalGap / 2);
  const exitX = from.x + corridor;
  const entryX = toX - corridor;
  const verticalX = from.x + horizontalGap / 2;

  return {
    id,
    fromMatchId: options.fromMatchId,
    toMatchId: to.id,
    fromBracket: options.fromBracket,
    toBracket: options.toBracket,
    dashed: options.dashed,
    allowHiddenSource: options.allowHiddenSource,
    points: [from.x, from.y, exitX, from.y, verticalX, from.y, verticalX, toY, entryX, toY, toX, toY]
  };
}

function createThirdPlaceConnector(
  id: string,
  from: LayoutMatchCard,
  to: LayoutMatchCard,
  slotIndex: 0 | 1
): LayoutConnector {
  const exitsDown = from.centerY <= to.centerY;
  const fromX = from.centerX;
  const fromY = exitsDown ? from.y + from.height : from.y;
  const targetY = to.slotRects[slotIndex].y + to.slotRects[slotIndex].height / 2;
  const targetX = to.x;
  const spineX = targetX - THIRD_PLACE_ENTRY_SPINE_GAP;
  const branchY = exitsDown
    ? Math.min(targetY - 12, fromY + THIRD_PLACE_BRANCH_OFFSET + slotIndex * 8)
    : Math.max(targetY + 12, fromY - THIRD_PLACE_BRANCH_OFFSET - (1 - slotIndex) * 8);

  return {
    id,
    fromMatchId: from.id,
    toMatchId: to.id,
    fromBracket: 'main',
    toBracket: 'third-place',
    dashed: true,
    points: [fromX, fromY, fromX, branchY, spineX, branchY, spineX, targetY, targetX, targetY]
  };
}

function getSeedCenterY(seedIndex: number): number {
  return FIRST_SEED_CENTER_Y + seedIndex * SEED_STEP;
}

function createSourceCenterResolver(bracket: ResolvedBracket) {
  const centerCache = new Map<string, number>();

  function getSourceCenterY(source: MatchSource): number {
    if (source.type === 'seed') {
      return getSeedCenterY(source.seedIndex);
    }

    return getMatchCenterY(source.matchId);
  }

  function getMatchCenterY(matchId: string): number {
    const cached = centerCache.get(matchId);
    if (cached !== undefined) {
      return cached;
    }

    const match = bracket.matches[matchId];
    if (!match) {
      return TOP_MARGIN + CARD_HEIGHT / 2;
    }

    const centerY = (getSourceCenterY(match.slots[0].source) + getSourceCenterY(match.slots[1].source)) / 2;
    centerCache.set(matchId, centerY);
    return centerY;
  }

  return {
    getMatchCenterY
  };
}

export function layoutBracket(bracket: ResolvedBracket): BracketLayout {
  const cached = cache.get(bracket);
  if (cached) {
    return cached;
  }

  const cards: Record<string, LayoutMatchCard> = {};
  const connectors: LayoutConnector[] = [];
  const roundLabels: LayoutRoundLabel[] = [];
  const visibleMainRounds = getVisibleMainRounds(bracket);
  const visibleMainColumnIndex = new Map<number, number>();
  const sourceCenterResolver = createSourceCenterResolver(bracket);

  visibleMainRounds.forEach((round, columnIndex) => {
    visibleMainColumnIndex.set(round.roundIndex, columnIndex);
  });

  visibleMainRounds.forEach((round) => {
    const columnIndex = visibleMainColumnIndex.get(round.roundIndex);
    if (columnIndex === undefined) {
      return;
    }

    const renderedMatchIds = round.matchIds.filter((matchId) => shouldRenderMatch(bracket, matchId));

    if (renderedMatchIds.length === 0) {
      return;
    }

    roundLabels.push({
      id: round.id,
      text: round.title,
      x: LEFT_MARGIN + columnIndex * ROUND_COLUMN_WIDTH + CARD_WIDTH / 2,
      y: LABEL_Y
    });

    renderedMatchIds.forEach((matchId) => {
      const card = createCard(columnIndex, sourceCenterResolver.getMatchCenterY(matchId), 'main');
      cards[matchId] = { ...card, id: matchId };
    });
  });

  const thirdPlaceId = bracket.thirdPlaceMatchId;
  if (thirdPlaceId && shouldRenderMatch(bracket, thirdPlaceId)) {
    const finalCard = cards[bracket.finalMatchId];

    if (finalCard) {
      const semifinalCards = bracket.semifinalMatchIds
        .map((matchId) => cards[matchId])
        .filter((card): card is LayoutMatchCard => Boolean(card));
      const thirdPlaceBase = createCard(0, 0, 'third-place');
      const [upperSemifinal, lowerSemifinal] = semifinalCards.sort((left, right) => left.centerY - right.centerY);
      const semifinalMidpointY =
        upperSemifinal && lowerSemifinal
          ? (upperSemifinal.centerY + lowerSemifinal.centerY) / 2
          : finalCard.centerY;
      const semifinalGap =
        upperSemifinal && lowerSemifinal
          ? Math.max(0, lowerSemifinal.y - (upperSemifinal.y + upperSemifinal.height))
          : 0;
      const centerBias = Math.max(
        THIRD_PLACE_CENTER_BIAS_MIN,
        Math.min(THIRD_PLACE_CENTER_BIAS_MAX, Math.round(semifinalGap * 0.18))
      );
      const thirdPlaceX = finalCard.x - CARD_WIDTH - THIRD_PLACE_TO_FINAL_GAP;
      const thirdPlaceY = semifinalMidpointY + centerBias - thirdPlaceBase.height / 2;
      const thirdPlaceCard: LayoutMatchCard = {
        ...thirdPlaceBase,
        id: thirdPlaceId,
        x: thirdPlaceX,
        y: thirdPlaceY,
        centerX: thirdPlaceX + thirdPlaceBase.width / 2,
        centerY: thirdPlaceY + thirdPlaceBase.height / 2,
        slotRects: [
          {
            x: thirdPlaceX + CARD_INSET,
            y: thirdPlaceY + CARD_INSET,
            width: CARD_WIDTH - CARD_INSET * 2,
            height: SLOT_HEIGHT
          },
          {
            x: thirdPlaceX + CARD_INSET,
            y: thirdPlaceY + CARD_INSET + SLOT_HEIGHT + SLOT_GAP,
            width: CARD_WIDTH - CARD_INSET * 2,
            height: SLOT_HEIGHT
          }
        ]
      };

      cards[thirdPlaceId] = thirdPlaceCard;
      roundLabels.push({
        id: 'label-third-place',
        text: '3·4위전',
        x: thirdPlaceCard.x + thirdPlaceCard.width / 2,
        y: thirdPlaceY - THIRD_PLACE_LABEL_OFFSET
      });
    }
  }

  Object.values(bracket.matches).forEach((match) => {
    if (!shouldRenderMatch(bracket, match.id)) {
      return;
    }

    const targetCard = cards[match.id];
    if (!targetCard) {
      return;
    }

    match.slots.forEach((slot, slotIndex) => {
      const anchor = resolveRenderedSourceAnchor(bracket, slot.source);
      if (!anchor) {
        return;
      }

      if (match.bracket === 'third-place') {
        if (anchor.kind !== 'match') {
          return;
        }

        const sourceCard = cards[anchor.matchId];
        if (!sourceCard) {
          return;
        }

        connectors.push(
          createThirdPlaceConnector(
            `connector-third-${anchor.matchId}-${match.id}-${slotIndex}`,
            sourceCard,
            targetCard,
            slotIndex as 0 | 1
          )
        );
        return;
      }

      if (anchor.kind === 'match') {
        const sourceCard = cards[anchor.matchId];
        if (!sourceCard) {
          return;
        }

        connectors.push(
          createConnector(
            `connector-${anchor.matchId}-${match.id}-${slotIndex}`,
            sourceCard,
            targetCard,
            slotIndex as 0 | 1,
            {
              fromBracket: bracket.matches[anchor.matchId].bracket,
              toBracket: match.bracket,
              dashed: sourceSkipsAutoAdvance(bracket, slot.source)
            }
          )
        );
        return;
      }

      connectors.push(
        createConnectorFromPoint(
          `connector-entry-${anchor.anchorMatchId}-${match.id}-${slotIndex}`,
          {
            x: Math.max(LEFT_MARGIN - 12, targetCard.x - AUTO_ADVANCE_ENTRY),
            y: targetCard.slotRects[slotIndex as 0 | 1].y + targetCard.slotRects[slotIndex as 0 | 1].height / 2
          },
          targetCard,
          slotIndex as 0 | 1,
          {
            fromMatchId: anchor.anchorMatchId,
            fromBracket: 'main',
            toBracket: match.bracket,
            dashed: true,
            allowHiddenSource: true
          }
        )
      );
    });
  });

  const allCards = Object.values(cards);
  const width =
    Math.max(...allCards.map((card) => card.x + card.width), LEFT_MARGIN + CARD_WIDTH) + LEFT_MARGIN;
  const height =
    Math.max(...allCards.map((card) => card.y + card.height), TOP_MARGIN + CARD_HEIGHT) + TOP_MARGIN;
  const layout: BracketLayout = {
    width,
    height,
    bounds: {
      x: 0,
      y: 0,
      width,
      height
    },
    cards,
    connectors,
    roundLabels
  };

  cache.set(bracket, layout);
  return layout;
}

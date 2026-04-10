import type {
  BracketStructureRound,
  MatchSource,
  ResolvedBracket
} from '$lib/types/bracket';

type BinaryAvailability = 0 | 1;

interface MatchRenderState {
  sourceAvailability: [BinaryAvailability, BinaryAvailability];
  canProduceWinner: boolean;
  canProduceLoser: boolean;
  shouldRender: boolean;
  winnerSourceIndex: 0 | 1 | null;
}

export type RenderSourceAnchor =
  | {
      kind: 'match';
      matchId: string;
    }
  | {
      kind: 'entry';
      anchorMatchId: string;
    };

const resolverCache = new WeakMap<
  ResolvedBracket,
  {
    getMatchRenderState: (matchId: string) => MatchRenderState;
  }
>();

function createRenderStateResolver(bracket: ResolvedBracket) {
  const cache = new Map<string, MatchRenderState>();
  const seedAvailability = new Map<number, BinaryAvailability>();

  Object.values(bracket.matches).forEach((match) => {
    match.slots.forEach((slot) => {
      if (slot.source.type === 'seed') {
        seedAvailability.set(slot.source.seedIndex, slot.participantId ? 1 : 0);
      }
    });
  });

  function getSourceAvailability(source: MatchSource): BinaryAvailability {
    if (source.type === 'seed') {
      return seedAvailability.get(source.seedIndex) ?? 0;
    }

    const matchState = getMatchRenderState(source.matchId);

    if (source.type === 'winner') {
      return matchState.canProduceWinner ? 1 : 0;
    }

    return matchState.canProduceLoser ? 1 : 0;
  }
  function getMatchRenderState(matchId: string): MatchRenderState {
    const cached = cache.get(matchId);
    if (cached) {
      return cached;
    }

    const match = bracket.matches[matchId];
    const sourceAvailability: [BinaryAvailability, BinaryAvailability] = [
      getSourceAvailability(match.slots[0].source),
      getSourceAvailability(match.slots[1].source)
    ];
    const canProduceWinner = sourceAvailability[0] === 1 || sourceAvailability[1] === 1;
    const shouldRender = sourceAvailability[0] === 1 && sourceAvailability[1] === 1;
    const canProduceLoser = shouldRender;
    const winnerSourceIndex =
      shouldRender || !canProduceWinner
        ? null
        : sourceAvailability[0] === 1
          ? 0
          : 1;
    const state: MatchRenderState = {
      sourceAvailability,
      canProduceWinner,
      canProduceLoser,
      shouldRender,
      winnerSourceIndex
    };

    cache.set(matchId, state);
    return state;
  }

  return {
    getMatchRenderState
  };
}

function getResolver(bracket: ResolvedBracket) {
  const cached = resolverCache.get(bracket);
  if (cached) {
    return cached;
  }

  const resolver = createRenderStateResolver(bracket);
  resolverCache.set(bracket, resolver);
  return resolver;
}

export function shouldRenderMatch(bracket: ResolvedBracket, matchId: string): boolean {
  return getResolver(bracket).getMatchRenderState(matchId).shouldRender;
}

export function getVisibleMainRounds(bracket: ResolvedBracket): BracketStructureRound[] {
  return bracket.rounds.filter(
    (round) =>
      round.bracket === 'main' && round.matchIds.some((matchId) => shouldRenderMatch(bracket, matchId))
  );
}

export function getIntroRoundMatchIds(bracket: ResolvedBracket): string[] {
  const introRound = getVisibleMainRounds(bracket)[0];

  if (!introRound) {
    return [];
  }

  return introRound.matchIds.filter((matchId) => shouldRenderMatch(bracket, matchId));
}

export function sourceSkipsAutoAdvance(bracket: ResolvedBracket, source: MatchSource): boolean {
  if (source.type !== 'winner') {
    return false;
  }

  const resolver = getResolver(bracket);
  const state = resolver.getMatchRenderState(source.matchId);
  return !state.shouldRender && state.canProduceWinner;
}

export function resolveRenderedSourceAnchor(
  bracket: ResolvedBracket,
  source: MatchSource
): RenderSourceAnchor | null {
  const resolver = getResolver(bracket);

  function trace(currentSource: MatchSource, currentHiddenAnchorId: string | null): RenderSourceAnchor | null {
    if (currentSource.type === 'seed') {
      return currentHiddenAnchorId
        ? {
            kind: 'entry',
            anchorMatchId: currentHiddenAnchorId
          }
        : null;
    }

    const state = resolver.getMatchRenderState(currentSource.matchId);

    if (currentSource.type === 'loser') {
      return state.shouldRender
        ? {
            kind: 'match',
            matchId: currentSource.matchId
          }
        : null;
    }

    if (state.shouldRender) {
      return {
        kind: 'match',
        matchId: currentSource.matchId
      };
    }

    if (!state.canProduceWinner || state.winnerSourceIndex === null) {
      return null;
    }

    const nextSource = bracket.matches[currentSource.matchId].slots[state.winnerSourceIndex].source;
    return trace(nextSource, currentHiddenAnchorId ?? currentSource.matchId);
  }

  return trace(source, null);
}

import type {
  BracketConnection,
  BracketEntrant,
  BracketRenderModel,
  MatchViewModel,
  PositionedMatchViewModel,
  PositionedRoundViewModel,
  SlotViewModel,
} from "../types/tournament";

export const BRACKET_CARD_WIDTH = 232;
export const BRACKET_SLOT_HEIGHT = 54;
export const BRACKET_SLOT_GAP = 10;
export const BRACKET_MATCH_HEIGHT =
  BRACKET_SLOT_HEIGHT * 2 + BRACKET_SLOT_GAP;
export const BRACKET_ROUND_GAP = 104;
export const BRACKET_PADDING_X = 72;
export const BRACKET_PADDING_TOP = 84;
export const BRACKET_PADDING_BOTTOM = 72;
export const BRACKET_BASE_MATCH_GAP = 28;
export const BRACKET_TITLE_HEIGHT = 40;

function createByeEntrant(seedIndex: number): BracketEntrant {
  return {
    id: `bye-${seedIndex}`,
    name: "BYE",
    isBye: true,
    participantId: null,
  };
}

export function createPreviewEntrants(
  seedSlots: Array<{ seedIndex: number; participantId: string | null; name: string }>,
): BracketEntrant[] {
  return seedSlots.map((slot) =>
    slot.participantId
      ? {
          id: slot.participantId,
          name: slot.name,
          isBye: false,
          participantId: slot.participantId,
        }
      : createByeEntrant(slot.seedIndex),
  );
}

export function getRoundCount(bracketSize: number): number {
  return Math.log2(bracketSize);
}

export function getRoundTitle(
  roundIndex: number,
  totalRounds: number,
): string {
  if (roundIndex === totalRounds - 1) {
    return "FINAL";
  }

  if (roundIndex === totalRounds - 2) {
    return "SEMI-FINAL";
  }

  if (roundIndex === totalRounds - 3) {
    return "QUARTER-FINAL";
  }

  return `ROUND ${roundIndex + 1}`;
}

function buildSlotViewModel(
  matchId: string,
  entrant: BracketEntrant | null,
  winner: BracketEntrant | null,
  selectedWinnerId: string | undefined,
  autoWinnerId: string | null,
  seedIndex?: number,
): SlotViewModel {
  if (!entrant) {
    return {
      id: `${matchId}-empty-${seedIndex ?? "pending"}`,
      label: "TBD",
      entrantId: null,
      participantId: null,
      seedIndex,
      isBye: false,
      isEmpty: true,
      isWinner: false,
      isSelected: false,
      isPending: true,
      autoAdvanced: false,
    };
  }

  return {
    id: `${matchId}-${entrant.id}`,
    label: entrant.name,
    entrantId: entrant.id,
    participantId: entrant.participantId,
    seedIndex,
    isBye: entrant.isBye,
    isEmpty: false,
    isWinner: winner?.id === entrant.id,
    isSelected: selectedWinnerId === entrant.id,
    isPending: false,
    autoAdvanced: autoWinnerId === entrant.id,
  };
}

function resolveWinner(
  topEntrant: BracketEntrant | null,
  bottomEntrant: BracketEntrant | null,
  selectedWinnerId: string | undefined,
): {
  winner: BracketEntrant | null;
  winnerSlotIndex: 0 | 1 | null;
  isAutoResolved: boolean;
  canSelectWinner: boolean;
} {
  const topReal = Boolean(topEntrant && !topEntrant.isBye);
  const bottomReal = Boolean(bottomEntrant && !bottomEntrant.isBye);

  if (!topEntrant && !bottomEntrant) {
    return {
      winner: null,
      winnerSlotIndex: null,
      isAutoResolved: false,
      canSelectWinner: false,
    };
  }

  if (topEntrant && !bottomEntrant) {
    return {
      winner: topEntrant,
      winnerSlotIndex: 0,
      isAutoResolved: true,
      canSelectWinner: false,
    };
  }

  if (!topEntrant && bottomEntrant) {
    return {
      winner: bottomEntrant,
      winnerSlotIndex: 1,
      isAutoResolved: true,
      canSelectWinner: false,
    };
  }

  if (topEntrant && bottomEntrant) {
    if (!topReal && bottomReal) {
      return {
        winner: bottomEntrant,
        winnerSlotIndex: 1,
        isAutoResolved: true,
        canSelectWinner: false,
      };
    }

    if (topReal && !bottomReal) {
      return {
        winner: topEntrant,
        winnerSlotIndex: 0,
        isAutoResolved: true,
        canSelectWinner: false,
      };
    }

    if (!topReal && !bottomReal) {
      return {
        winner: topEntrant,
        winnerSlotIndex: 0,
        isAutoResolved: true,
        canSelectWinner: false,
      };
    }

    if (selectedWinnerId === topEntrant.id) {
      return {
        winner: topEntrant,
        winnerSlotIndex: 0,
        isAutoResolved: false,
        canSelectWinner: true,
      };
    }

    if (selectedWinnerId === bottomEntrant.id) {
      return {
        winner: bottomEntrant,
        winnerSlotIndex: 1,
        isAutoResolved: false,
        canSelectWinner: true,
      };
    }

    return {
      winner: null,
      winnerSlotIndex: null,
      isAutoResolved: false,
      canSelectWinner: true,
    };
  }

  return {
    winner: null,
    winnerSlotIndex: null,
    isAutoResolved: false,
    canSelectWinner: false,
  };
}

function createMatchViewModel(
  roundIndex: number,
  matchIndex: number,
  totalRounds: number,
  topEntrant: BracketEntrant | null,
  bottomEntrant: BracketEntrant | null,
  selectedWinnerId: string | undefined,
): MatchViewModel {
  const matchId = `round-${roundIndex}-match-${matchIndex}`;
  const resolution = resolveWinner(topEntrant, bottomEntrant, selectedWinnerId);
  const autoWinnerId = resolution.isAutoResolved ? resolution.winner?.id ?? null : null;

  return {
    id: matchId,
    roundIndex,
    matchIndex,
    title: getRoundTitle(roundIndex, totalRounds),
    topSlot: buildSlotViewModel(
      matchId,
      topEntrant,
      resolution.winner,
      selectedWinnerId,
      autoWinnerId,
      roundIndex === 0 ? matchIndex * 2 : undefined,
    ),
    bottomSlot: buildSlotViewModel(
      matchId,
      bottomEntrant,
      resolution.winner,
      selectedWinnerId,
      autoWinnerId,
      roundIndex === 0 ? matchIndex * 2 + 1 : undefined,
    ),
    winner: resolution.winner,
    winnerId: resolution.winner?.id ?? null,
    winnerSlotIndex: resolution.winnerSlotIndex,
    canSelectWinner: resolution.canSelectWinner,
    isAutoResolved: resolution.isAutoResolved,
    isComplete: Boolean(resolution.winner),
  };
}

function buildRounds(
  entrants: BracketEntrant[],
  selectedWinnerIds: Record<string, string>,
): MatchViewModel[][] {
  const totalRounds = getRoundCount(entrants.length);
  const rounds: MatchViewModel[][] = [];

  const firstRoundMatches = entrants.length / 2;
  const openingRound = Array.from({ length: firstRoundMatches }, (_, matchIndex) =>
    createMatchViewModel(
      0,
      matchIndex,
      totalRounds,
      entrants[matchIndex * 2] ?? null,
      entrants[matchIndex * 2 + 1] ?? null,
      selectedWinnerIds[`round-0-match-${matchIndex}`],
    ),
  );

  rounds.push(openingRound);

  for (let roundIndex = 1; roundIndex < totalRounds; roundIndex += 1) {
    const previousRound = rounds[roundIndex - 1];
    const currentRoundMatches = previousRound.length / 2;
    const currentRound = Array.from(
      { length: currentRoundMatches },
      (_, matchIndex) =>
        createMatchViewModel(
          roundIndex,
          matchIndex,
          totalRounds,
          previousRound[matchIndex * 2]?.winner ?? null,
          previousRound[matchIndex * 2 + 1]?.winner ?? null,
          selectedWinnerIds[`round-${roundIndex}-match-${matchIndex}`],
        ),
    );

    rounds.push(currentRound);
  }

  return rounds;
}

function applyLayout(rounds: MatchViewModel[][]): BracketRenderModel {
  const positionedRounds: PositionedRoundViewModel[] = [];
  const connections: BracketConnection[] = [];
  const roundCenters: number[][] = [];
  const roundTitleOffset = BRACKET_TITLE_HEIGHT + BRACKET_PADDING_TOP;

  rounds.forEach((roundMatches, roundIndex) => {
    const x = BRACKET_PADDING_X + roundIndex * (BRACKET_CARD_WIDTH + BRACKET_ROUND_GAP);
    const centers =
      roundIndex === 0
        ? roundMatches.map(
            (_, matchIndex) =>
              roundTitleOffset +
              matchIndex * (BRACKET_MATCH_HEIGHT + BRACKET_BASE_MATCH_GAP) +
              BRACKET_MATCH_HEIGHT / 2,
          )
        : roundMatches.map(
            (_, matchIndex) =>
              (roundCenters[roundIndex - 1][matchIndex * 2] +
                roundCenters[roundIndex - 1][matchIndex * 2 + 1]) /
              2,
          );

    roundCenters.push(centers);

    const matches: PositionedMatchViewModel[] = roundMatches.map((match, matchIndex) => ({
      ...match,
      x,
      centerY: centers[matchIndex],
      y: centers[matchIndex] - BRACKET_MATCH_HEIGHT / 2,
    }));

    positionedRounds.push({
      id: `round-${roundIndex}`,
      title: roundMatches[0]?.title ?? getRoundTitle(roundIndex, rounds.length),
      x,
      matches,
    });
  });

  positionedRounds.forEach((round, roundIndex) => {
    if (roundIndex === 0) {
      return;
    }

    round.matches.forEach((match, matchIndex) => {
      const previousRound = positionedRounds[roundIndex - 1];
      const topSource = previousRound.matches[matchIndex * 2];
      const bottomSource = previousRound.matches[matchIndex * 2 + 1];

      connections.push(
        {
          id: `${topSource.id}-to-${match.id}-top`,
          fromMatchId: topSource.id,
          toMatchId: match.id,
          fromX: topSource.x + BRACKET_CARD_WIDTH,
          fromY: topSource.centerY,
          toX: match.x,
          toY: match.y + BRACKET_SLOT_HEIGHT / 2,
          targetSlot: "top",
        },
        {
          id: `${bottomSource.id}-to-${match.id}-bottom`,
          fromMatchId: bottomSource.id,
          toMatchId: match.id,
          fromX: bottomSource.x + BRACKET_CARD_WIDTH,
          fromY: bottomSource.centerY,
          toX: match.x,
          toY:
            match.y +
            BRACKET_SLOT_HEIGHT +
            BRACKET_SLOT_GAP +
            BRACKET_SLOT_HEIGHT / 2,
          targetSlot: "bottom",
        },
      );
    });
  });

  const widestRoundX =
    positionedRounds[positionedRounds.length - 1]?.x ?? BRACKET_PADDING_X;
  const width = widestRoundX + BRACKET_CARD_WIDTH + BRACKET_PADDING_X;
  const firstRoundMatches = positionedRounds[0]?.matches ?? [];
  const deepestY =
    firstRoundMatches[firstRoundMatches.length - 1]?.y ?? BRACKET_PADDING_TOP;
  const height = deepestY + BRACKET_MATCH_HEIGHT + BRACKET_PADDING_BOTTOM;
  const champion =
    positionedRounds[positionedRounds.length - 1]?.matches[0]?.winner ?? null;

  return {
    rounds: positionedRounds,
    connections,
    width,
    height,
    champion,
    totalRounds: positionedRounds.length,
  };
}

export function buildBracketRenderModel(
  entrants: BracketEntrant[],
  selectedWinnerIds: Record<string, string> = {},
): BracketRenderModel {
  if (entrants.length === 0) {
    return {
      rounds: [],
      connections: [],
      width: BRACKET_CARD_WIDTH + BRACKET_PADDING_X * 2,
      height: BRACKET_MATCH_HEIGHT + BRACKET_PADDING_TOP + BRACKET_PADDING_BOTTOM,
      champion: null,
      totalRounds: 0,
    };
  }

  return applyLayout(buildRounds(entrants, selectedWinnerIds));
}

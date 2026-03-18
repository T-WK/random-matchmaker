import type {
  Entrant,
  Match,
  MatchSlot,
  Round,
  TournamentProgress,
  TournamentSize,
  WinnerSelections,
} from "../types/tournament";
import { shuffle } from "./shuffle";
import {
  getRoundLabel,
  isParticipantEntrant,
  sanitizeParticipantNames,
  trimParticipantName,
} from "./tournamentHelpers";

function createParticipant(id: string, name: string): Entrant {
  return {
    id,
    kind: "participant",
    name: trimParticipantName(name),
  };
}

function createBye(id: string): Entrant {
  return {
    id,
    kind: "bye",
    name: "BYE",
  };
}

function createEmptyEntrant(id: string): Entrant {
  return {
    id,
    kind: "empty",
    name: "",
  };
}

function createSeedOrder(size: number) {
  let seeds = [1, 2];

  while (seeds.length < size) {
    const sum = seeds.length * 2 + 1;
    seeds = seeds.flatMap((seed) => [seed, sum - seed]);
  }

  return seeds.map((seed) => seed - 1);
}

function createSlot(matchId: string, slotIndex: number, entrant: Entrant | null, sourceMatchId: string | null): MatchSlot {
  return {
    id: `${matchId}-slot-${slotIndex}`,
    entrant,
    sourceMatchId,
  };
}

function buildBracket(size: TournamentSize, firstRoundEntrants: Entrant[]) {
  const totalRounds = Math.log2(size);

  return Array.from({ length: totalRounds }, (_, roundIndex) => {
    const matchCount = size / 2 ** (roundIndex + 1);
    const matches: Match[] = Array.from({ length: matchCount }, (_, matchIndex) => {
      const matchId = `round-${roundIndex}-match-${matchIndex}`;
      const nextMatchId =
        roundIndex < totalRounds - 1 ? `round-${roundIndex + 1}-match-${Math.floor(matchIndex / 2)}` : null;
      const nextSlotIndex = roundIndex < totalRounds - 1 ? ((matchIndex % 2) as 0 | 1) : null;
      const slots =
        roundIndex === 0
          ? ([
              createSlot(matchId, 0, firstRoundEntrants[matchIndex * 2] ?? null, null),
              createSlot(matchId, 1, firstRoundEntrants[matchIndex * 2 + 1] ?? null, null),
            ] as [MatchSlot, MatchSlot])
          : ([
              createSlot(matchId, 0, null, `round-${roundIndex - 1}-match-${matchIndex * 2}`),
              createSlot(matchId, 1, null, `round-${roundIndex - 1}-match-${matchIndex * 2 + 1}`),
            ] as [MatchSlot, MatchSlot]);

      return {
        id: matchId,
        label: `${matchIndex + 1}경기`,
        roundIndex,
        matchIndex,
        nextMatchId,
        nextSlotIndex,
        slots,
        winnerId: null,
        resolved: false,
        resolution: null,
      };
    });

    return {
      id: `round-${roundIndex}`,
      roundIndex,
      label: getRoundLabel(size, roundIndex),
      matches,
    };
  });
}

export function createRandomBracket(size: TournamentSize, rawNames: string[]) {
  const participantNames = shuffle(sanitizeParticipantNames(rawNames)).slice(0, size);
  const seedOrder = createSeedOrder(size);
  const seededEntrants = Array.from({ length: size }, (_, index) => createBye(`random-bye-${index}`));

  participantNames.forEach((name, participantIndex) => {
    const slotIndex = seedOrder[participantIndex];
    seededEntrants[slotIndex] = createParticipant(`random-participant-${slotIndex}-${participantIndex}`, name);
  });

  return buildBracket(size, seededEntrants);
}

export function createEmptyBracket(size: TournamentSize) {
  const entrants = Array.from({ length: size }, (_, index) => createEmptyEntrant(`manual-slot-${index}`));
  return buildBracket(size, entrants);
}

export function updateManualSlotName(rounds: Round[], matchId: string, slotIndex: 0 | 1, rawValue: string) {
  const trimmed = trimParticipantName(rawValue);

  return rounds.map((round) => {
    if (round.roundIndex !== 0) {
      return round;
    }

    return {
      ...round,
      matches: round.matches.map((match) => {
        if (match.id !== matchId) {
          return match;
        }

        const nextSlots = match.slots.map((slot, currentIndex) => {
          if (currentIndex !== slotIndex) {
            return slot;
          }

          const entrantId = slot.entrant?.id ?? `${slot.id}-entrant`;

          return {
            ...slot,
            entrant: trimmed ? createParticipant(entrantId, trimmed) : createEmptyEntrant(entrantId),
          };
        }) as [MatchSlot, MatchSlot];

        return {
          ...match,
          slots: nextSlots,
        };
      }),
    };
  });
}

export function finalizeManualBracket(rounds: Round[]) {
  return rounds.map((round) => ({
    ...round,
    matches: round.matches.map((match) => ({
      ...match,
      winnerId: null,
      resolved: false,
      resolution: null,
      slots: match.slots.map((slot) => {
        if (round.roundIndex !== 0) {
          return {
            ...slot,
            entrant: null,
          };
        }

        if (!slot.entrant || slot.entrant.kind === "empty") {
          return {
            ...slot,
            entrant: createBye(slot.entrant?.id ?? `${slot.id}-bye`),
          };
        }

        if (slot.entrant.kind === "participant") {
          return {
            ...slot,
            entrant: createParticipant(slot.entrant.id, slot.entrant.name),
          };
        }

        return slot;
      }) as [MatchSlot, MatchSlot],
    })),
  }));
}

type ResolvedMatchMap = Map<string, Match>;
type SlotState = "participant" | "resolved-empty" | "pending";

function getSlotState(slot: MatchSlot, resolvedMatches: ResolvedMatchMap): SlotState {
  if (slot.entrant?.kind === "participant") {
    return "participant";
  }

  if (slot.entrant?.kind === "bye" || slot.entrant?.kind === "empty") {
    return "resolved-empty";
  }

  if (!slot.sourceMatchId) {
    return "resolved-empty";
  }

  const sourceMatch = resolvedMatches.get(slot.sourceMatchId);

  if (!sourceMatch || !sourceMatch.resolved) {
    return "pending";
  }

  return sourceMatch.winnerId ? "participant" : "resolved-empty";
}

function resolveSlotEntrant(slot: MatchSlot, resolvedMatches: ResolvedMatchMap) {
  if (!slot.sourceMatchId) {
    return slot.entrant;
  }

  const sourceMatch = resolvedMatches.get(slot.sourceMatchId);

  if (!sourceMatch?.resolved || !sourceMatch.winnerId) {
    return null;
  }

  return sourceMatch.slots.find((candidate) => candidate.entrant?.id === sourceMatch.winnerId)?.entrant ?? null;
}

export function resolveBracket(baseRounds: Round[], winnerSelections: WinnerSelections): TournamentProgress {
  const resolvedMatches = new Map<string, Match>();

  const rounds = baseRounds.map((round) => {
    const matches = round.matches.map((match) => {
      const slots = match.slots.map((slot) => ({
        ...slot,
        entrant: resolveSlotEntrant(slot, resolvedMatches),
      })) as [MatchSlot, MatchSlot];
      const slotStates = slots.map((slot) => getSlotState(slot, resolvedMatches));
      const participants = slots.map((slot) => slot.entrant).filter(isParticipantEntrant);
      const manualWinnerId = winnerSelections[match.id];
      const manualWinner = participants.find((entrant) => entrant.id === manualWinnerId) ?? null;
      let resolved = false;
      let resolution: Match["resolution"] = null;
      let winner: Entrant | null = null;

      if (manualWinner) {
        resolved = true;
        resolution = "manual";
        winner = manualWinner;
      } else if (
        participants.length === 1 &&
        slotStates.every((state) => state !== "pending") &&
        slotStates.some((state) => state === "resolved-empty")
      ) {
        resolved = true;
        resolution = "auto";
        winner = participants[0];
      } else if (participants.length === 0 && slotStates.every((state) => state === "resolved-empty")) {
        resolved = true;
        resolution = "auto";
      }

      const resolvedMatch: Match = {
        ...match,
        slots,
        winnerId: winner?.id ?? null,
        resolved,
        resolution,
      };

      resolvedMatches.set(match.id, resolvedMatch);
      return resolvedMatch;
    });

    return {
      ...round,
      matches,
    };
  });

  const finalRound = rounds[rounds.length - 1];
  const finalMatch = finalRound?.matches[0];
  const champion =
    finalMatch?.resolved && finalMatch.winnerId
      ? finalMatch.slots.find((slot) => slot.entrant?.id === finalMatch.winnerId)?.entrant ?? null
      : null;

  return {
    rounds,
    champion: champion && champion.kind === "participant" ? champion : null,
  };
}

export function buildDescendantMatchMap(rounds: Round[]) {
  const nextMatchById = new Map<string, string | null>();
  const descendants = new Map<string, string[]>();

  rounds.forEach((round) => {
    round.matches.forEach((match) => {
      nextMatchById.set(match.id, match.nextMatchId);
    });
  });

  nextMatchById.forEach((nextMatchId, matchId) => {
    const path: string[] = [];
    let cursor = nextMatchId;

    while (cursor) {
      path.push(cursor);
      cursor = nextMatchById.get(cursor) ?? null;
    }

    descendants.set(matchId, path);
  });

  return descendants;
}

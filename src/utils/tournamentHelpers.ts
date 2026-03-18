import type { Entrant, Match, Round, TournamentPhase, TournamentSize } from "../types/tournament";

export const TOURNAMENT_SIZES: TournamentSize[] = [4, 8, 16, 32];

export function trimParticipantName(value: string) {
  return value.trim();
}

export function sanitizeParticipantNames(values: string[]) {
  return values.map(trimParticipantName).filter(Boolean);
}

export function resizeParticipantNames(values: string[], size: TournamentSize) {
  const nextValues = values.slice(0, size);

  while (nextValues.length < size) {
    nextValues.push("");
  }

  return nextValues;
}

export function extractDuplicateNames(values: string[]) {
  const seen = new Map<string, string>();
  const duplicates = new Set<string>();

  sanitizeParticipantNames(values).forEach((name) => {
    const normalized = name.toLocaleLowerCase();
    const existing = seen.get(normalized);

    if (existing) {
      duplicates.add(existing);
      return;
    }

    seen.set(normalized, name);
  });

  return [...duplicates];
}

export function getRoundLabel(size: TournamentSize, roundIndex: number) {
  const roundSize = size / 2 ** roundIndex;

  if (roundSize === 2) {
    return "결승";
  }

  return `${roundSize}강`;
}

export function createEmptyParticipantList(size: TournamentSize) {
  return Array.from({ length: size }, () => "");
}

export function isParticipantEntrant(entrant: Entrant | null): entrant is Entrant {
  return Boolean(entrant && entrant.kind === "participant");
}

export function countParticipants(values: string[]) {
  return sanitizeParticipantNames(values).length;
}

export function getFirstRoundNames(rounds: Round[] | null) {
  if (!rounds || rounds.length === 0) {
    return [];
  }

  return rounds[0].matches.flatMap((match) =>
    match.slots.map((slot) => {
      if (!slot.entrant) {
        return "";
      }

      return slot.entrant.kind === "participant" ? slot.entrant.name : "";
    }),
  );
}

export function countBracketParticipants(rounds: Round[] | null) {
  return countParticipants(getFirstRoundNames(rounds));
}

export function getByeCount(size: TournamentSize, participantCount: number) {
  return Math.max(0, size - participantCount);
}

export function getPhaseIndex(phase: TournamentPhase) {
  if (phase === "setup") {
    return 0;
  }

  if (phase === "manualEdit" || phase === "randomReveal" || phase === "randomPreview") {
    return 1;
  }

  if (phase === "live") {
    return 2;
  }

  return 3;
}

export function isMatchReadyForSelection(match: Match) {
  return match.slots.filter((slot) => slot.entrant?.kind === "participant").length === 2;
}

export function getEntrantLabel(entrant: Entrant | null) {
  if (!entrant) {
    return "대기 중";
  }

  if (entrant.kind === "bye") {
    return "BYE";
  }

  if (entrant.kind === "empty") {
    return "빈 슬롯";
  }

  return entrant.name;
}

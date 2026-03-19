import { shuffleArray } from "./shuffle";

function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function parseSingleParticipant(rawValue: string): string | null {
  const normalizedValue = normalizeWhitespace(rawValue);
  return normalizedValue.length > 0 ? normalizedValue : null;
}

export function parseBulkParticipants(rawValue: string): string[] {
  return rawValue
    .split(/[,\n]/)
    .map((entry) => normalizeWhitespace(entry))
    .filter((entry) => entry.length > 0);
}

export function fillSeedsSequentially(
  seedParticipantIds: Array<string | null>,
  participantIds: string[],
): Array<string | null> {
  const nextSeedIds = [...seedParticipantIds];
  let participantPointer = 0;

  for (
    let seedIndex = 0;
    seedIndex < nextSeedIds.length && participantPointer < participantIds.length;
    seedIndex += 1
  ) {
    if (!nextSeedIds[seedIndex]) {
      nextSeedIds[seedIndex] = participantIds[participantPointer];
      participantPointer += 1;
    }
  }

  return nextSeedIds;
}

export function fillSeedsRandomly(
  seedParticipantIds: Array<string | null>,
  participantIds: string[],
): Array<string | null> {
  const nextSeedIds = [...seedParticipantIds];
  const emptySeedIndexes = nextSeedIds
    .map((participantId, seedIndex) => (participantId ? -1 : seedIndex))
    .filter((seedIndex) => seedIndex >= 0);

  const shuffledSeedIndexes = shuffleArray(emptySeedIndexes);

  participantIds.forEach((participantId, participantIndex) => {
    const seedIndex = shuffledSeedIndexes[participantIndex];

    if (seedIndex !== undefined) {
      nextSeedIds[seedIndex] = participantId;
    }
  });

  return nextSeedIds;
}

export function reshuffleSeedAssignments(
  size: number,
  participantIds: string[],
): Array<string | null> {
  return fillSeedsRandomly(Array<string | null>(size).fill(null), participantIds);
}

export function findDuplicateNames(names: string[]): string[] {
  const bucket = new Map<string, string[]>();

  names.forEach((name) => {
    const key = name.trim().toLocaleLowerCase();
    const currentNames = bucket.get(key) ?? [];
    currentNames.push(name);
    bucket.set(key, currentNames);
  });

  return [...bucket.values()]
    .filter((entries) => entries.length > 1)
    .map((entries) => entries[0]);
}

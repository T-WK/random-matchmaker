import { browser } from '$app/environment';

import type { TournamentRecord, TournamentSummary } from '$lib/types/tournament';

const STORAGE_VERSION = 1;
const INDEX_KEY = `random-matchmaker:index:v${STORAGE_VERSION}`;
const TOURNAMENT_KEY_PREFIX = `random-matchmaker:tournament:v${STORAGE_VERSION}:`;

function getTournamentKey(id: string): string {
  return `${TOURNAMENT_KEY_PREFIX}${id}`;
}

function parseJson<T>(value: string | null): T | null {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function sortSummaries(list: TournamentSummary[]): TournamentSummary[] {
  return [...list].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function createSummary(tournament: TournamentRecord): TournamentSummary {
  return {
    id: tournament.id,
    name: tournament.name,
    createdAt: tournament.createdAt,
    updatedAt: tournament.updatedAt,
    participantCount: tournament.participants.length,
    status: tournament.status,
    includeThirdPlace: tournament.settings.includeThirdPlace
  };
}

export function listStoredTournaments(): TournamentSummary[] {
  if (!browser) {
    return [];
  }

  const index = parseJson<TournamentSummary[]>(window.localStorage.getItem(INDEX_KEY));
  return sortSummaries(index ?? []);
}

export function loadStoredTournament(id: string): TournamentRecord | null {
  if (!browser) {
    return null;
  }

  return parseJson<TournamentRecord>(window.localStorage.getItem(getTournamentKey(id)));
}

export function saveStoredTournament(tournament: TournamentRecord): void {
  if (!browser) {
    return;
  }

  window.localStorage.setItem(getTournamentKey(tournament.id), JSON.stringify(tournament));

  const currentIndex = listStoredTournaments().filter((item) => item.id !== tournament.id);
  currentIndex.push(createSummary(tournament));
  window.localStorage.setItem(INDEX_KEY, JSON.stringify(sortSummaries(currentIndex)));
}

export function deleteStoredTournament(id: string): void {
  if (!browser) {
    return;
  }

  window.localStorage.removeItem(getTournamentKey(id));
  const nextIndex = listStoredTournaments().filter((item) => item.id !== id);
  window.localStorage.setItem(INDEX_KEY, JSON.stringify(nextIndex));
}

import { writable } from 'svelte/store';

import type {
  CreateTournamentInput,
  TournamentRecord,
  TournamentSummary,
  TournamentViewState
} from '$lib/types/tournament';
import { advanceWinner } from '$lib/utils/advanceWinner';
import { buildTournamentRecord, recomputeTournament } from '$lib/utils/generateBracket';
import {
  deleteStoredTournament,
  listStoredTournaments,
  loadStoredTournament,
  saveStoredTournament
} from '$lib/utils/localStorage';

const currentTournament = writable<TournamentRecord | null>(null);
const savedTournaments = writable<TournamentSummary[]>([]);

function refreshSaved(): TournamentSummary[] {
  const list = listStoredTournaments();
  savedTournaments.set(list);
  return list;
}

export const tournamentStore = {
  subscribe: currentTournament.subscribe,
  saved: {
    subscribe: savedTournaments.subscribe
  },
  refreshSaved,
  clearCurrent() {
    currentTournament.set(null);
  },
  create(input: CreateTournamentInput): TournamentRecord {
    const tournament = buildTournamentRecord(input);
    saveStoredTournament(tournament);
    currentTournament.set(tournament);
    refreshSaved();
    return tournament;
  },
  load(id: string): TournamentRecord | null {
    const stored = loadStoredTournament(id);

    if (!stored) {
      currentTournament.set(null);
      return null;
    }

    const normalized = recomputeTournament(stored, stored.manualWinners, { touch: false });
    currentTournament.set(normalized);
    saveStoredTournament(normalized);
    refreshSaved();
    return normalized;
  },
  pickWinner(matchId: string, participantId: string): TournamentRecord | null {
    let nextTournament: TournamentRecord | null = null;

    currentTournament.update((tournament) => {
      if (!tournament) {
        return tournament;
      }

      nextTournament = advanceWinner(tournament, matchId, participantId).tournament;
      saveStoredTournament(nextTournament);
      return nextTournament;
    });

    refreshSaved();
    return nextTournament;
  },
  updateViewState(viewState: TournamentViewState): void {
    currentTournament.update((tournament) => {
      if (!tournament) {
        return tournament;
      }

      const nextTournament: TournamentRecord = {
        ...tournament,
        updatedAt: new Date().toISOString(),
        viewState
      };

      saveStoredTournament(nextTournament);
      refreshSaved();
      return nextTournament;
    });
  },
  delete(id: string): void {
    deleteStoredTournament(id);
    currentTournament.update((tournament) => {
      if (tournament?.id === id) {
        return null;
      }

      return tournament;
    });
    refreshSaved();
  }
};

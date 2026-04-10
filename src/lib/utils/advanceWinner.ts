import type { WinnerSelectionChange } from '$lib/types/tournament';
import { recomputeTournament } from '$lib/utils/generateBracket';

export function advanceWinner(
  tournament: WinnerSelectionChange['tournament'],
  matchId: string,
  participantId: string
): WinnerSelectionChange {
  const previousStatus = tournament.status;
  const existingWinner = tournament.manualWinners[matchId];
  const nextManualWinners = { ...tournament.manualWinners };

  if (existingWinner === participantId) {
    delete nextManualWinners[matchId];
  } else {
    nextManualWinners[matchId] = participantId;
  }

  const nextTournament = recomputeTournament(tournament, nextManualWinners);

  return {
    tournament: nextTournament,
    previousStatus,
    changedMatch: nextTournament.bracket.matches[matchId] ?? null,
    winnerChanged: existingWinner !== participantId,
    finishedNow: previousStatus !== 'completed' && nextTournament.status === 'completed'
  };
}

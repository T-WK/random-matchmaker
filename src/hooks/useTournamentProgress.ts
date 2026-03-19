import { useCallback, useMemo } from "react";

import { useTournamentContext } from "../state/TournamentProvider";
import { buildBracketRenderModel } from "../utils/bracket";

export function useTournamentProgress() {
  const { state, dispatch } = useTournamentContext();

  const bracketModel = useMemo(() => {
    if (!state.play) {
      return null;
    }

    return buildBracketRenderModel(
      state.play.confirmedSeeds.map((seed) => seed.entrant),
      state.play.selectedWinnerIds,
    );
  }, [state.play]);

  const selectWinner = useCallback(
    (matchId: string, entrantId: string) => {
      dispatch({
        type: "select-winner",
        payload: {
          matchId,
          entrantId,
        },
      });
    },
    [dispatch],
  );

  const resetProgress = useCallback(() => {
    dispatch({
      type: "reset-play",
    });
  }, [dispatch]);

  const resetTournament = useCallback(() => {
    dispatch({
      type: "reset-tournament",
    });
  }, [dispatch]);

  return {
    setup: state.setup,
    play: state.play,
    bracketModel,
    champion: bracketModel?.champion ?? null,
    selectWinner,
    resetProgress,
    resetTournament,
  };
}

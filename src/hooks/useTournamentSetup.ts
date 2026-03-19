import { useCallback } from "react";

import type { TournamentSetup } from "../types/tournament";
import { useTournamentContext } from "../state/TournamentProvider";

export function useTournamentSetup() {
  const { state, dispatch } = useTournamentContext();

  const initializeTournament = useCallback(
    (setup: TournamentSetup) => {
      dispatch({
        type: "initialize-tournament",
        payload: setup,
      });
    },
    [dispatch],
  );

  return {
    setup: state.setup,
    initializeTournament,
  };
}

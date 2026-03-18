import { useCallback } from "react";
import type { Round, TournamentSize } from "../types/tournament";
import { createEmptyBracket, createRandomBracket, finalizeManualBracket } from "../utils/bracket";

export function useBracketGenerator() {
  const createRandomTournament = useCallback((size: TournamentSize, names: string[]) => {
    return createRandomBracket(size, names);
  }, []);

  const createManualTournament = useCallback((size: TournamentSize) => {
    return createEmptyBracket(size);
  }, []);

  const confirmManualTournament = useCallback((rounds: Round[]) => {
    return finalizeManualBracket(rounds);
  }, []);

  return {
    createManualTournament,
    createRandomTournament,
    confirmManualTournament,
  };
}

import { useCallback, useEffect, useMemo, useState } from "react";
import type { MatchInteraction, Round, WinnerSelections } from "../types/tournament";
import { buildDescendantMatchMap, resolveBracket } from "../utils/bracket";

const EMPTY_PROGRESS = {
  champion: null,
  rounds: [] as Round[],
};

export function useTournamentProgress(baseRounds: Round[] | null) {
  const [winnerSelections, setWinnerSelections] = useState<WinnerSelections>({});
  const [lastInteraction, setLastInteraction] = useState<MatchInteraction | null>(null);

  const descendantMap = useMemo(() => {
    return baseRounds ? buildDescendantMatchMap(baseRounds) : new Map<string, string[]>();
  }, [baseRounds]);

  useEffect(() => {
    setWinnerSelections({});
    setLastInteraction(null);
  }, [baseRounds]);

  const progress = useMemo(() => {
    if (!baseRounds) {
      return EMPTY_PROGRESS;
    }

    return resolveBracket(baseRounds, winnerSelections);
  }, [baseRounds, winnerSelections]);

  const selectWinner = useCallback(
    (matchId: string, entrantId: string) => {
      setWinnerSelections((previousSelections) => {
        if (previousSelections[matchId] === entrantId) {
          return previousSelections;
        }

        const nextSelections = {
          ...previousSelections,
          [matchId]: entrantId,
        };

        (descendantMap.get(matchId) ?? []).forEach((descendantId) => {
          delete nextSelections[descendantId];
        });

        return nextSelections;
      });

      setLastInteraction({
        entrantId,
        matchId,
        timestamp: Date.now(),
      });
    },
    [descendantMap],
  );

  const resetSelections = useCallback(() => {
    setWinnerSelections({});
    setLastInteraction(null);
  }, []);

  return {
    ...progress,
    lastInteraction,
    resetSelections,
    selectWinner,
    winnerSelections,
  };
}

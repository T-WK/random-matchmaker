import { memo } from "react";

import type { PositionedRoundViewModel } from "../types/tournament";
import { MatchCard } from "./MatchCard";

interface BracketColumnProps {
  round: PositionedRoundViewModel;
  mode: "builder" | "play";
  manualMode: boolean;
  selectedSeedIndex: number | null;
  onSeedSelect?: (seedIndex: number) => void;
  onWinnerSelect?: (matchId: string, entrantId: string) => void;
}

export const BracketColumn = memo(function BracketColumn({
  round,
  mode,
  manualMode,
  selectedSeedIndex,
  onSeedSelect,
  onWinnerSelect,
}: BracketColumnProps) {
  return (
    <div className="bracket-column">
      <div className="bracket-column__title" style={{ left: `${round.x}px` }}>
        {round.title}
      </div>

      {round.matches.map((match) => (
        <MatchCard
          key={match.id}
          match={match}
          mode={mode}
          manualMode={manualMode}
          selectedSeedIndex={selectedSeedIndex}
          onSeedSelect={onSeedSelect}
          onWinnerSelect={onWinnerSelect}
        />
      ))}
    </div>
  );
});

import { memo } from "react";
import type { Match, MatchInteraction, Round } from "../types/tournament";
import MatchCard from "./MatchCard";

type RoundColumnSide = "left" | "right" | "center";

interface RoundColumnProps {
  editable?: boolean;
  interaction: MatchInteraction | null;
  matches: Match[];
  onSelectWinner?: (matchId: string, entrantId: string) => void;
  onSlotNameChange?: (matchId: string, slotIndex: 0 | 1, value: string) => void;
  revealCount: number;
  round: Round;
  side: RoundColumnSide;
}

const RoundColumn = memo(function RoundColumn({
  editable = false,
  interaction,
  matches,
  onSelectWinner,
  onSlotNameChange,
  revealCount,
  round,
  side,
}: RoundColumnProps) {
  if (matches.length === 0) {
    return null;
  }

  return (
    <section className={`round-column round-column--${side}`}>
      <div className="round-column__header">
        <p className="round-column__eyebrow">Round {round.roundIndex + 1}</p>
        <h3 className="round-column__title">{round.label}</h3>
      </div>

      <div className="round-column__matches">
        {matches.map((match) => {
          const isVisible = round.roundIndex > 0 ? true : match.matchIndex < revealCount;

          return (
            <MatchCard
              editable={editable && round.roundIndex === 0}
              interaction={interaction}
              isVisible={isVisible}
              key={match.id}
              match={match}
              onSelectWinner={onSelectWinner}
              onSlotNameChange={onSlotNameChange}
            />
          );
        })}
      </div>
    </section>
  );
});

export default RoundColumn;
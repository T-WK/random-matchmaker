import { memo } from "react";
import type { Match, MatchInteraction } from "../types/tournament";
import { isMatchReadyForSelection } from "../utils/tournamentHelpers";
import PlayerSlot from "./PlayerSlot";

interface MatchCardProps {
  editable?: boolean;
  interaction: MatchInteraction | null;
  isVisible: boolean;
  match: Match;
  onSelectWinner?: (matchId: string, entrantId: string) => void;
  onSlotNameChange?: (matchId: string, slotIndex: 0 | 1, value: string) => void;
}

const MatchCard = memo(function MatchCard({
  editable = false,
  interaction,
  isVisible,
  match,
  onSelectWinner,
  onSlotNameChange,
}: MatchCardProps) {
  const matchReady = isMatchReadyForSelection(match);

  if (!isVisible) {
    return (
      <article className="match-card match-card--hidden">
        <header className="match-card__header">
          <span className="match-card__title">매치업 공개 전</span>
          <span className="match-card__state">준비 중</span>
        </header>
        <div className="match-card__slots">
          <div className="match-card__placeholder" />
          <div className="match-card__placeholder" />
        </div>
      </article>
    );
  }

  return (
    <article className="match-card match-card--visible">
      <header className="match-card__header">
        <span className="match-card__title">{match.label}</span>
        <span className={`match-card__state match-card__state--${match.resolution ?? "idle"}`}>
          {match.resolution === "manual"
            ? "선택 완료"
            : match.resolution === "auto"
              ? "자동 진출"
              : editable
                ? "직접 입력"
                : "대기"}
        </span>
      </header>

      <div className="match-card__slots">
        {match.slots.map((slot, slotIndex) => {
          const entrant = slot.entrant;
          const entrantId = entrant?.id ?? `${match.id}-slot-${slotIndex}`;
          const isWinner = Boolean(entrant && entrant.id === match.winnerId);
          const isSpotlight =
            Boolean(interaction && entrant?.id === interaction.entrantId) &&
            (interaction?.matchId === match.id || slot.sourceMatchId === interaction?.matchId);

          return (
            <PlayerSlot
              key={entrantId}
              editable={editable}
              entrant={entrant}
              isSelectable={Boolean(!editable && matchReady && entrant?.kind === "participant")}
              isSpotlight={isSpotlight}
              isWinner={isWinner}
              onChange={
                editable
                  ? (value) => onSlotNameChange?.(match.id, slotIndex as 0 | 1, value)
                  : undefined
              }
              onSelect={
                !editable && entrant?.kind === "participant"
                  ? () => onSelectWinner?.(match.id, entrant.id)
                  : undefined
              }
            />
          );
        })}
      </div>
    </article>
  );
});

export default MatchCard;

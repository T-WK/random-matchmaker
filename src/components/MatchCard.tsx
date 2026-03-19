import { memo } from "react";

import type { PositionedMatchViewModel } from "../types/tournament";
import { PlayerSlot } from "./PlayerSlot";

interface MatchCardProps {
  match: PositionedMatchViewModel;
  mode: "builder" | "play";
  manualMode: boolean;
  selectedSeedIndex: number | null;
  onSeedSelect?: (seedIndex: number) => void;
  onWinnerSelect?: (matchId: string, entrantId: string) => void;
}

function getMatchHint(match: PositionedMatchViewModel, mode: "builder" | "play"): string {
  if (mode === "builder") {
    return match.roundIndex === 0 ? "초기 슬롯" : "자동 계산 미리보기";
  }

  if (match.isAutoResolved) {
    return "자동 진출";
  }

  if (match.canSelectWinner) {
    return "승자를 클릭하세요";
  }

  if (match.isComplete) {
    return "결과 확정";
  }

  return "이전 라운드 대기";
}

export const MatchCard = memo(function MatchCard({
  match,
  mode,
  manualMode,
  selectedSeedIndex,
  onSeedSelect,
  onWinnerSelect,
}: MatchCardProps) {
  const topInteractive =
    mode === "play"
      ? match.canSelectWinner &&
        Boolean(match.topSlot.entrantId) &&
        !match.topSlot.isBye
      : manualMode &&
        match.roundIndex === 0 &&
        match.topSlot.seedIndex !== undefined;

  const bottomInteractive =
    mode === "play"
      ? match.canSelectWinner &&
        Boolean(match.bottomSlot.entrantId) &&
        !match.bottomSlot.isBye
      : manualMode &&
        match.roundIndex === 0 &&
        match.bottomSlot.seedIndex !== undefined;

  return (
    <div
      className={`match-card ${
        match.winnerId && mode === "play" ? "match-card--resolved" : ""
      }`}
      style={{
        left: `${match.x}px`,
        top: `${match.y}px`,
      }}
    >
      <div className="match-card__meta">
        <span>{match.title}</span>
        <span>{getMatchHint(match, mode)}</span>
      </div>

      <PlayerSlot
        slot={match.topSlot}
        isActive={selectedSeedIndex === match.topSlot.seedIndex}
        isInteractive={topInteractive}
        onClick={() => {
          if (mode === "play" && match.topSlot.entrantId) {
            onWinnerSelect?.(match.id, match.topSlot.entrantId);
          } else if (match.topSlot.seedIndex !== undefined) {
            onSeedSelect?.(match.topSlot.seedIndex);
          }
        }}
      />

      <PlayerSlot
        slot={match.bottomSlot}
        isActive={selectedSeedIndex === match.bottomSlot.seedIndex}
        isInteractive={bottomInteractive}
        onClick={() => {
          if (mode === "play" && match.bottomSlot.entrantId) {
            onWinnerSelect?.(match.id, match.bottomSlot.entrantId);
          } else if (match.bottomSlot.seedIndex !== undefined) {
            onSeedSelect?.(match.bottomSlot.seedIndex);
          }
        }}
      />
    </div>
  );
});

import { useMemo } from "react";
import type { MatchInteraction, Match, Round, TournamentPhase } from "../types/tournament";
import RoundColumn from "./RoundColumn";

interface BracketProps {
  editable?: boolean;
  interaction: MatchInteraction | null;
  onSelectWinner?: (matchId: string, entrantId: string) => void;
  onSlotNameChange?: (matchId: string, slotIndex: 0 | 1, value: string) => void;
  phase: TournamentPhase;
  revealCount: number;
  rounds: Round[];
}

function Bracket({
  editable = false,
  interaction,
  onSelectWinner,
  onSlotNameChange,
  phase,
  revealCount,
  rounds,
}: BracketProps) {
  const { finalRound, leftRounds, rightRounds } = useMemo(() => {
    if (rounds.length === 0) {
      return {
        finalRound: null,
        leftRounds: [] as Array<{ matches: Match[]; round: Round }>,
        rightRounds: [] as Array<{ matches: Match[]; round: Round }>,
      };
    }

    const roundsBeforeFinal = rounds.slice(0, -1);
    const finalRoundCandidate = rounds[rounds.length - 1] ?? null;
    const left = roundsBeforeFinal.map((round) => ({
      matches: round.matches.slice(0, round.matches.length / 2),
      round,
    }));
    const right = roundsBeforeFinal
      .map((round) => ({
        matches: round.matches.slice(round.matches.length / 2),
        round,
      }))
      .reverse();

    return {
      finalRound: finalRoundCandidate,
      leftRounds: left,
      rightRounds: right,
    };
  }, [rounds]);

  if (rounds.length === 0) {
    return (
      <div className="empty-board">
        <div className="empty-board__glow" />
        <h2 className="empty-board__title">대진표를 생성하세요</h2>
        <p className="empty-board__description">
          {phase === "setup"
            ? "왼쪽 플로팅 패널에서 방식과 대진 규모를 정한 뒤 대진을 확정하면 여기에서 바로 진행됩니다."
            : "아직 표시할 브래킷이 없습니다."}
        </p>
      </div>
    );
  }

  return (
    <div className="bracket-shell">
      <div className="bracket-shell__legend">
        <span className="legend-pill">좌우 대칭 브래킷</span>
        <span className="legend-pill">승자 클릭 진출</span>
        <span className="legend-pill">자동 부전승 처리</span>
      </div>

      <div className="bracket-stage">
        <div className="bracket-side bracket-side--left">
          {leftRounds.map(({ matches, round }) => (
            <RoundColumn
              editable={editable}
              interaction={interaction}
              key={`${round.id}-left`}
              matches={matches}
              onSelectWinner={onSelectWinner}
              onSlotNameChange={onSlotNameChange}
              revealCount={round.roundIndex === 0 ? revealCount : Number.MAX_SAFE_INTEGER}
              round={round}
              side="left"
            />
          ))}
        </div>

        {finalRound ? (
          <div className="bracket-center">
            <RoundColumn
              editable={editable}
              interaction={interaction}
              key={`${finalRound.id}-center`}
              matches={finalRound.matches}
              onSelectWinner={onSelectWinner}
              onSlotNameChange={onSlotNameChange}
              revealCount={Number.MAX_SAFE_INTEGER}
              round={finalRound}
              side="center"
            />
          </div>
        ) : null}

        <div className="bracket-side bracket-side--right">
          {rightRounds.map(({ matches, round }) => (
            <RoundColumn
              editable={editable}
              interaction={interaction}
              key={`${round.id}-right`}
              matches={matches}
              onSelectWinner={onSelectWinner}
              onSlotNameChange={onSlotNameChange}
              revealCount={round.roundIndex === 0 ? revealCount : Number.MAX_SAFE_INTEGER}
              round={round}
              side="right"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Bracket;
import { useEffect, useState } from "react";

import { ActionBar } from "../components/ActionBar";
import { BracketCanvas } from "../components/BracketCanvas";
import { BracketViewport } from "../components/BracketViewport";
import { TournamentHeader } from "../components/TournamentHeader";
import { WinnerOverlay } from "../components/WinnerOverlay";
import { useTournamentProgress } from "../hooks/useTournamentProgress";

interface TournamentPlayPageProps {
  onBackToBuilder: () => void;
  onMissingSetup: () => void;
  onMissingBracket: () => void;
  onNewTournament: () => void;
}

export function TournamentPlayPage({
  onBackToBuilder,
  onMissingSetup,
  onMissingBracket,
  onNewTournament,
}: TournamentPlayPageProps) {
  const {
    setup,
    play,
    bracketModel,
    champion,
    selectWinner,
    resetProgress,
    resetTournament,
  } = useTournamentProgress();
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);

  useEffect(() => {
    if (!setup) {
      onMissingSetup();
      return;
    }

    if (!play) {
      onMissingBracket();
    }
  }, [onMissingBracket, onMissingSetup, play, setup]);

  useEffect(() => {
    if (champion && !champion.isBye) {
      setIsOverlayOpen(true);
    }
  }, [champion]);

  if (!setup || !play || !bracketModel) {
    return null;
  }

  return (
    <main className="page-shell">
      <div className="page-shell__backdrop page-shell__backdrop--play" />

      <div className="page-layout">
        <TournamentHeader
          eyebrow="Step 3"
          title={setup.title}
          size={setup.size}
          mode={setup.mode}
          description="각 매치의 승자를 클릭하면 다음 라운드로 자동 전파됩니다. BYE는 즉시 자동 진출 처리됩니다."
        />

        <ActionBar
          actions={[
            {
              label: "제작 페이지로",
              onClick: onBackToBuilder,
              variant: "ghost",
            },
            {
              label: "진행 초기화",
              onClick: resetProgress,
              variant: "secondary",
            },
            {
              label: "새 토너먼트",
              onClick: () => {
                resetTournament();
                onNewTournament();
              },
              variant: "primary",
            },
          ]}
        />

        <section className="panel bracket-panel">
          <div className="panel__header">
            <div>
              <h2 className="panel__title">토너먼트 진행</h2>
              <p className="panel__description">
                승자가 확정된 슬롯은 강조되고, 결승 종료 시 우승자 연출이 표시됩니다.
              </p>
            </div>

            {champion && !champion.isBye ? (
              <div className="champion-banner">
                <span className="pill-label">Winner</span>
                <strong>{champion.name}</strong>
              </div>
            ) : null}
          </div>

          <BracketViewport
            contentWidth={bracketModel.width}
            contentHeight={bracketModel.height}
          >
            <BracketCanvas
              model={bracketModel}
              mode="play"
              selectedSeedIndex={null}
              onWinnerSelect={selectWinner}
            />
          </BracketViewport>
        </section>
      </div>

      {champion && !champion.isBye ? (
        <WinnerOverlay
          winnerName={champion.name}
          open={isOverlayOpen}
          onClose={() => setIsOverlayOpen(false)}
        />
      ) : null}
    </main>
  );
}

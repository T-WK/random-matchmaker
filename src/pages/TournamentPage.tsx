import { useCallback, useEffect, useState } from "react";
import Bracket from "../components/Bracket";
import TournamentSetup from "../components/TournamentSetup";
import WinnerBanner from "../components/WinnerBanner";
import { useTournament } from "../hooks/useTournament";
import { getPhaseIndex } from "../utils/tournamentHelpers";

const STEPS = ["설정", "대진 확정", "승자 진행", "우승"];

function TournamentPage() {
  const tournament = useTournament();
  const [isBracketExpanded, setIsBracketExpanded] = useState(false);
  const stepIndex = getPhaseIndex(tournament.phase);
  const revealCount = tournament.phase === "manualEdit" ? Number.MAX_SAFE_INTEGER : tournament.revealCount;

  useEffect(() => {
    if (!isBracketExpanded) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsBracketExpanded(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isBracketExpanded]);

  const handleToggleBracketZoom = useCallback(() => {
    setIsBracketExpanded((currentValue) => !currentValue);
  }, []);

  return (
    <main className="tournament-page">
      <aside className="floating-setup-area">
        <TournamentSetup
          manualByeCount={tournament.manualByeCount}
          manualDuplicates={tournament.manualDuplicates}
          manualParticipantCount={tournament.manualParticipantCount}
          mode={tournament.mode}
          notice={tournament.notice}
          onBackToSetup={tournament.handleBackToSetup}
          onConfirmManualBracket={tournament.handleConfirmManualBracket}
          onConfirmRandomBracket={tournament.handleConfirmRandomBracket}
          onCreateManualBracket={tournament.handleCreateManualBracket}
          onGenerateRandom={tournament.handleGenerateRandom}
          onModeChange={tournament.handleModeChange}
          onRandomParticipantChange={tournament.handleRandomParticipantChange}
          onRegenerateRandom={tournament.handleRegenerateRandom}
          onSizeChange={tournament.handleSizeChange}
          phase={tournament.phase}
          randomByeCount={tournament.randomByeCount}
          randomDuplicates={tournament.randomDuplicates}
          randomParticipantCount={tournament.randomParticipantCount}
          randomParticipants={tournament.randomParticipants}
          size={tournament.size}
        />
      </aside>

      <section className="hero-banner">
        <div>
          <p className="hero-banner__eyebrow">Random Matchmaker</p>
          <h1 className="hero-banner__title">랜덤 대진표 생성기</h1>
          <p className="hero-banner__description">
            좌우 대칭 브래킷으로 더 넓고 읽기 쉬운 토너먼트 UI를 제공합니다. 참가자 설정은 좌측 플로팅 패널에서 유지하고,
            메인 영역은 브래킷에 집중하도록 재구성했습니다.
          </p>
        </div>

        <div className="hero-banner__stats">
          <div className="stat-tile">
            <span className="stat-tile__label">현재 포맷</span>
            <strong className="stat-tile__value">{tournament.size}강</strong>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__label">생성 방식</span>
            <strong className="stat-tile__value">{tournament.mode === "random" ? "랜덤 생성" : "사용자 생성"}</strong>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__label">현재 단계</span>
            <strong className="stat-tile__value">{STEPS[stepIndex]}</strong>
          </div>
        </div>
      </section>

      <section className="step-strip" aria-label="진행 단계">
        {STEPS.map((step, index) => (
          <div className={`step-strip__item${index <= stepIndex ? " step-strip__item--active" : ""}`} key={step}>
            <span className="step-strip__index">{index + 1}</span>
            <span className="step-strip__label">{step}</span>
          </div>
        ))}
      </section>

      <section className="main-bracket-stage">
        <section className={`board-panel${isBracketExpanded ? " board-panel--expanded" : ""}`}>
          <div className="board-panel__header">
            <div>
              <p className="board-panel__eyebrow">Live Bracket</p>
              <h2 className="board-panel__title">
                {tournament.phase === "manualEdit"
                  ? "빈 브래킷을 직접 채우는 중"
                  : tournament.phase === "randomReveal"
                    ? "랜덤 대진을 긴장감 있게 공개하는 중"
                    : tournament.phase === "randomPreview"
                      ? "브래킷을 확인하고 확정하세요"
                      : tournament.phase === "live"
                        ? "승자를 선택해 다음 라운드로 진출시키세요"
                        : tournament.phase === "completed"
                          ? "우승자가 결정되었습니다"
                          : "아직 대진표가 생성되지 않았습니다"}
              </h2>
            </div>

            <div className="board-panel__controls">
              <p className="board-panel__description">
                첫 라운드는 좌우 외곽에서 시작하고, 결승은 중앙에 배치됩니다. 16강과 32강도 세로로 길게 늘어지지 않고
                시선이 자연스럽게 중앙으로 모이도록 조정했습니다.
              </p>
              <button
                aria-label="대진표 확대 토글"
                className="board-panel__fullscreen-button"
                onClick={handleToggleBracketZoom}
                type="button"
              >
                <span aria-hidden="true" className="board-panel__fullscreen-icon">
                  {isBracketExpanded ? "-" : "+"}
                </span>
                <span>{isBracketExpanded ? "대진표 축소" : "대진표 확대"}</span>
              </button>
            </div>
          </div>

          <div className="board-panel__body">
            <Bracket
              editable={tournament.phase === "manualEdit"}
              interaction={tournament.lastInteraction}
              onSelectWinner={tournament.handleSelectWinner}
              onSlotNameChange={tournament.handleManualSlotChange}
              phase={tournament.phase}
              revealCount={revealCount}
              rounds={tournament.displayRounds}
            />
          </div>
        </section>
      </section>

      <WinnerBanner
        champion={tournament.champion}
        onReviewResults={tournament.handleReviewResults}
        visible={tournament.winnerBannerVisible}
      />
    </main>
  );
}

export default TournamentPage;
import type { GenerationMode, TournamentPhase, TournamentSize } from "../types/tournament";
import { TOURNAMENT_SIZES } from "../utils/tournamentHelpers";
import ActionButtons from "./ActionButtons";
import ParticipantInput from "./ParticipantInput";

interface TournamentSetupProps {
  manualByeCount: number;
  manualDuplicates: string[];
  manualParticipantCount: number;
  mode: GenerationMode;
  notice: string | null;
  onBackToSetup: () => void;
  onConfirmManualBracket: () => void;
  onConfirmRandomBracket: () => void;
  onCreateManualBracket: () => void;
  onGenerateRandom: () => void;
  onModeChange: (mode: GenerationMode) => void;
  onRandomParticipantChange: (index: number, value: string) => void;
  onRegenerateRandom: () => void;
  onSizeChange: (size: TournamentSize) => void;
  phase: TournamentPhase;
  randomByeCount: number;
  randomDuplicates: string[];
  randomParticipantCount: number;
  randomParticipants: string[];
  size: TournamentSize;
}

function TournamentSetup({
  manualByeCount,
  manualDuplicates,
  manualParticipantCount,
  mode,
  notice,
  onBackToSetup,
  onConfirmManualBracket,
  onConfirmRandomBracket,
  onCreateManualBracket,
  onGenerateRandom,
  onModeChange,
  onRandomParticipantChange,
  onRegenerateRandom,
  onSizeChange,
  phase,
  randomByeCount,
  randomDuplicates,
  randomParticipantCount,
  randomParticipants,
  size,
}: TournamentSetupProps) {
  const setupLocked = phase !== "setup";
  const visibleDuplicates = phase === "manualEdit" ? manualDuplicates : randomDuplicates;
  const currentParticipantCount = phase === "manualEdit" ? manualParticipantCount : randomParticipantCount;
  const currentByeCount = phase === "manualEdit" ? manualByeCount : randomByeCount;

  const renderActions = () => {
    if (phase === "setup" && mode === "random") {
      return <ActionButtons actions={[{ label: "랜덤 대진 생성", onClick: onGenerateRandom, variant: "primary", stretch: true }]} />;
    }

    if (phase === "setup" && mode === "manual") {
      return <ActionButtons actions={[{ label: "빈 대진표 만들기", onClick: onCreateManualBracket, variant: "primary", stretch: true }]} />;
    }

    if (phase === "manualEdit") {
      return (
        <ActionButtons
          actions={[
            { label: "대진표 확정", onClick: onConfirmManualBracket, variant: "primary", stretch: true },
            { label: "처음으로", onClick: onBackToSetup, variant: "ghost", stretch: true },
          ]}
        />
      );
    }

    if (phase === "randomPreview") {
      return (
        <ActionButtons
          actions={[
            { label: "재생성", onClick: onRegenerateRandom, variant: "secondary", stretch: true },
            { label: "확정", onClick: onConfirmRandomBracket, variant: "primary", stretch: true },
            { label: "처음으로", onClick: onBackToSetup, variant: "ghost", stretch: true },
          ]}
        />
      );
    }

    if (phase === "randomReveal") {
      return <ActionButtons actions={[{ label: "처음으로", onClick: onBackToSetup, variant: "ghost", stretch: true }]} />;
    }

    return <ActionButtons actions={[{ label: "새 토너먼트", onClick: onBackToSetup, variant: "ghost", stretch: true }]} />;
  };

  return (
    <aside className="setup-panel">
      <div className="panel-card panel-card--hero">
        <p className="panel-card__eyebrow">Tournament Control</p>
        <h2 className="panel-card__title">브래킷을 설계하고 즉시 진행하세요</h2>
        <p className="panel-card__description">
          랜덤 셔플 공개 연출과 직접 작성 모드를 모두 지원합니다. 빈 슬롯은 자동으로 부전승 처리됩니다.
        </p>
      </div>

      <div className="panel-card">
        <div className="panel-card__section">
          <span className="section-label">대진 규모</span>
          <div className="chip-group">
            {TOURNAMENT_SIZES.map((option) => (
              <button
                className={`chip-button${size === option ? " chip-button--active" : ""}`}
                disabled={setupLocked}
                key={option}
                onClick={() => onSizeChange(option)}
                type="button"
              >
                {option}강
              </button>
            ))}
          </div>
        </div>

        <div className="panel-card__section">
          <span className="section-label">생성 방식</span>
          <div className="mode-grid">
            <button
              className={`mode-card${mode === "random" ? " mode-card--active" : ""}`}
              disabled={setupLocked}
              onClick={() => onModeChange("random")}
              type="button"
            >
              <strong>랜덤 생성</strong>
              <span>참가자만 입력하면 경기별로 순차 공개합니다.</span>
            </button>
            <button
              className={`mode-card${mode === "manual" ? " mode-card--active" : ""}`}
              disabled={setupLocked}
              onClick={() => onModeChange("manual")}
              type="button"
            >
              <strong>사용자 생성</strong>
              <span>빈 브래킷을 만든 뒤 슬롯을 직접 채웁니다.</span>
            </button>
          </div>
        </div>
      </div>

      {phase === "setup" && mode === "random" ? (
        <div className="panel-card">
          <div className="panel-card__section panel-card__section--tight">
            <div className="section-row">
              <span className="section-label">참가자 입력</span>
              <span className="section-meta">최대 {size}명</span>
            </div>
            <div className="participant-grid">
              {randomParticipants.map((participant, index) => {
                const duplicate = randomDuplicates.includes(participant.trim());
                return (
                  <ParticipantInput
                    duplicate={Boolean(participant.trim()) && duplicate}
                    index={index}
                    key={`participant-${index}`}
                    onChange={onRandomParticipantChange}
                    value={participant}
                  />
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      <div className="panel-card panel-card--status">
        <div className="status-grid">
          <div>
            <span className="section-label">입력 참가자</span>
            <strong className="status-value">{currentParticipantCount}명</strong>
          </div>
          <div>
            <span className="section-label">자동 부전승</span>
            <strong className="status-value">{currentByeCount}칸</strong>
          </div>
          <div>
            <span className="section-label">현재 단계</span>
            <strong className="status-value">{phase === "setup" ? "설정" : phase === "manualEdit" ? "직접 작성" : phase === "randomReveal" ? "공개 중" : phase === "randomPreview" ? "대진 확인" : phase === "live" ? "승자 진행" : "우승 확정"}</strong>
          </div>
        </div>

        {notice ? <p className="notice notice--info">{notice}</p> : null}
        {visibleDuplicates.length > 0 ? (
          <p className="notice notice--warning">중복 이름이 있습니다: {visibleDuplicates.join(", ")} (진행은 가능합니다)</p>
        ) : null}
        {(phase === "setup" || phase === "manualEdit") && currentParticipantCount <= 1 ? (
          <p className="notice notice--subtle">1명만 있어도 진행은 가능하며, 남은 자리는 자동으로 부전승 처리됩니다.</p>
        ) : null}

        {renderActions()}
      </div>
    </aside>
  );
}

export default TournamentSetup;

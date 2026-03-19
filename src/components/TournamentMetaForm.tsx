import { BRACKET_SIZE_OPTIONS, type BracketSize, type TournamentMode } from "../types/tournament";

interface TournamentMetaFormProps {
  title: string;
  size: BracketSize;
  mode: TournamentMode;
  errorMessage: string | null;
  onTitleChange: (value: string) => void;
  onSizeChange: (value: BracketSize) => void;
  onModeChange: (value: TournamentMode) => void;
  onSubmit: () => void;
}

export function TournamentMetaForm({
  title,
  size,
  mode,
  errorMessage,
  onTitleChange,
  onSizeChange,
  onModeChange,
  onSubmit,
}: TournamentMetaFormProps) {
  return (
    <section className="panel hero-panel">
      <div className="hero-panel__copy">
        <span className="pill-label">Tournament Flow</span>
        <h1 className="hero-panel__title">브래킷을 한 화면에 몰아넣지 않고, 단계별로 깔끔하게 진행합니다.</h1>
        <p className="hero-panel__description">
          토너먼트 이름과 규모를 정하고, 제작 단계에서 참가자를 채운 뒤,
          실제 진행 화면에서 승자를 선택하는 3단계 흐름입니다.
        </p>
      </div>

      <div className="setup-grid">
        <label className="field-block">
          <span className="field-block__label">토너먼트 이름</span>
          <input
            className="text-input"
            placeholder="예: 사내 봄맞이 토너먼트"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
          />
        </label>

        <div className="field-block">
          <span className="field-block__label">대진 규모</span>
          <div className="option-grid">
            {BRACKET_SIZE_OPTIONS.map((option) => (
              <button
                key={option}
                className={`option-card ${size === option ? "option-card--active" : ""}`}
                type="button"
                onClick={() => onSizeChange(option)}
              >
                <span className="option-card__title">{option}강</span>
                <span className="option-card__meta">{option / 2}개 매치로 시작</span>
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <span className="field-block__label">생성 방식</span>
          <div className="option-grid option-grid--mode">
            <button
              className={`option-card ${mode === "random" ? "option-card--active" : ""}`}
              type="button"
              onClick={() => onModeChange("random")}
            >
              <span className="option-card__title">랜덤 대진 생성</span>
              <span className="option-card__meta">참가자를 랜덤 슬롯에 자동 배치</span>
            </button>

            <button
              className={`option-card ${mode === "manual" ? "option-card--active" : ""}`}
              type="button"
              onClick={() => onModeChange("manual")}
            >
              <span className="option-card__title">사용자 직접 생성</span>
              <span className="option-card__meta">슬롯을 선택해서 이름을 직접 조정</span>
            </button>
          </div>
        </div>
      </div>

      <div className="hero-panel__footer">
        {errorMessage ? <p className="validation-text">{errorMessage}</p> : <div />}
        <button
          className="button button--primary button--large"
          type="button"
          onClick={onSubmit}
        >
          대진 생성 시작
        </button>
      </div>
    </section>
  );
}

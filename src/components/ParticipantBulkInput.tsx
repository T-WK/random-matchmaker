import type { TournamentMode } from "../types/tournament";

interface SelectedSeedMeta {
  seedIndex: number;
  currentLabel: string;
  isEmpty: boolean;
}

interface ParticipantBulkInputProps {
  mode: TournamentMode;
  remainingSlots: number;
  singleValue: string;
  bulkValue: string;
  selectedSeed: SelectedSeedMeta | null;
  seedEditorValue: string;
  onSingleChange: (value: string) => void;
  onBulkChange: (value: string) => void;
  onSeedEditorChange: (value: string) => void;
  onAddSingle: () => void;
  onAddBulk: () => void;
  onApplySeedEdit: () => void;
  onClearSelectedSeed: () => void;
}

export function ParticipantBulkInput({
  mode,
  remainingSlots,
  singleValue,
  bulkValue,
  selectedSeed,
  seedEditorValue,
  onSingleChange,
  onBulkChange,
  onSeedEditorChange,
  onAddSingle,
  onAddBulk,
  onApplySeedEdit,
  onClearSelectedSeed,
}: ParticipantBulkInputProps) {
  return (
    <section className="panel side-panel">
      <div className="panel__header">
        <div>
          <h2 className="panel__title">참가자 입력</h2>
          <p className="panel__description">
            남은 슬롯 {remainingSlots}개
            {mode === "random"
              ? " · 추가 즉시 랜덤 슬롯에 배치됩니다."
              : " · 추가 즉시 빈 슬롯부터 순서대로 채워집니다."}
          </p>
        </div>
      </div>

      <div className="side-panel__section">
        <label className="field-block">
          <span className="field-block__label">한 명씩 추가</span>
          <div className="inline-input">
            <input
              className="text-input"
              placeholder="이름 입력"
              value={singleValue}
              onChange={(event) => onSingleChange(event.target.value)}
            />
            <button className="button button--secondary" type="button" onClick={onAddSingle}>
              추가
            </button>
          </div>
        </label>
      </div>

      <div className="side-panel__section">
        <label className="field-block">
          <span className="field-block__label">쉼표 기준 일괄 입력</span>
          <textarea
            className="text-area"
            placeholder="홍길동, 김철수, 이영희, 박민수"
            value={bulkValue}
            onChange={(event) => onBulkChange(event.target.value)}
          />
        </label>
        <button className="button button--secondary button--wide" type="button" onClick={onAddBulk}>
          일괄 추가
        </button>
      </div>

      {mode === "manual" ? (
        <div className="side-panel__section side-panel__section--highlight">
          <div className="field-block">
            <span className="field-block__label">선택 슬롯 직접 편집</span>
            <p className="field-block__hint">
              {selectedSeed
                ? `현재 선택: Seed ${selectedSeed.seedIndex + 1} · ${
                    selectedSeed.isEmpty ? "비어 있음" : selectedSeed.currentLabel
                  }`
                : "브래킷의 슬롯을 클릭하면 여기서 직접 이름을 수정할 수 있습니다."}
            </p>
          </div>

          <div className="inline-input">
            <input
              className="text-input"
              placeholder="선택한 슬롯의 이름"
              disabled={!selectedSeed}
              value={seedEditorValue}
              onChange={(event) => onSeedEditorChange(event.target.value)}
            />
            <button
              className="button button--secondary"
              type="button"
              disabled={!selectedSeed}
              onClick={onApplySeedEdit}
            >
              반영
            </button>
          </div>

          <button
            className="button button--ghost button--wide"
            type="button"
            disabled={!selectedSeed || selectedSeed.isEmpty}
            onClick={onClearSelectedSeed}
          >
            선택 슬롯 비우기
          </button>
        </div>
      ) : null}
    </section>
  );
}

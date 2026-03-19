import { useEffect, useMemo, useState } from "react";

import { ActionBar } from "../components/ActionBar";
import { BracketCanvas } from "../components/BracketCanvas";
import { BracketViewport } from "../components/BracketViewport";
import { ParticipantBulkInput } from "../components/ParticipantBulkInput";
import { ParticipantList } from "../components/ParticipantList";
import { TournamentHeader } from "../components/TournamentHeader";
import { useBracketBuilder } from "../hooks/useBracketBuilder";
import { parseBulkParticipants, parseSingleParticipant } from "../utils/participants";

interface TournamentBuilderPageProps {
  onBack: () => void;
  onComplete: () => void;
  onMissingSetup: () => void;
}

export function TournamentBuilderPage({
  onBack,
  onComplete,
  onMissingSetup,
}: TournamentBuilderPageProps) {
  const {
    setup,
    seedSlots,
    participants,
    duplicateNames,
    participantCount,
    remainingSlots,
    bracketModel,
    addParticipants,
    removeParticipant,
    clearParticipants,
    shuffleSeeds,
    updateSeedName,
    clearSeed,
    confirmBracket,
  } = useBracketBuilder();
  const [singleValue, setSingleValue] = useState("");
  const [bulkValue, setBulkValue] = useState("");
  const [selectedSeedIndex, setSelectedSeedIndex] = useState<number | null>(0);
  const [seedEditorValue, setSeedEditorValue] = useState("");

  useEffect(() => {
    if (!setup) {
      onMissingSetup();
    }
  }, [onMissingSetup, setup]);

  useEffect(() => {
    if (!seedSlots.length) {
      setSelectedSeedIndex(null);
      return;
    }

    setSelectedSeedIndex((currentValue) =>
      currentValue !== null && currentValue < seedSlots.length ? currentValue : 0,
    );
  }, [seedSlots.length]);

  const selectedSeed = useMemo(() => {
    if (selectedSeedIndex === null) {
      return null;
    }

    return seedSlots[selectedSeedIndex] ?? null;
  }, [seedSlots, selectedSeedIndex]);

  useEffect(() => {
    setSeedEditorValue(
      selectedSeed && !selectedSeed.isEmpty ? selectedSeed.name : "",
    );
  }, [selectedSeed]);

  if (!setup || !bracketModel) {
    return null;
  }

  const handleAddSingle = () => {
    const participantName = parseSingleParticipant(singleValue);

    if (!participantName) {
      return;
    }

    addParticipants([participantName]);
    setSingleValue("");
  };

  const handleAddBulk = () => {
    const participantNames = parseBulkParticipants(bulkValue);

    if (participantNames.length === 0) {
      return;
    }

    addParticipants(participantNames);
    setBulkValue("");
  };

  const handleApplySeedEdit = () => {
    if (selectedSeedIndex === null) {
      return;
    }

    updateSeedName(selectedSeedIndex, seedEditorValue);
  };

  const handleConfirmBracket = () => {
    if (participantCount === 0) {
      return;
    }

    confirmBracket();
    onComplete();
  };

  return (
    <main className="page-shell">
      <div className="page-shell__backdrop page-shell__backdrop--builder" />

      <div className="page-layout">
        <TournamentHeader
          eyebrow="Step 2"
          title={setup.title}
          size={setup.size}
          mode={setup.mode}
          description="참가자 입력과 브래킷 제작을 분리해, 미리보기와 슬롯 편집에 집중할 수 있도록 구성했습니다."
        />

        <ActionBar
          actions={[
            {
              label: "처음으로",
              onClick: onBack,
              variant: "ghost",
            },
            {
              label: "전체 삭제",
              onClick: clearParticipants,
              variant: "ghost",
            },
            ...(setup.mode === "random"
              ? [
                  {
                    label: "랜덤 셔플",
                    onClick: shuffleSeeds,
                    variant: "secondary" as const,
                    disabled: participantCount < 2,
                  },
                ]
              : []),
            {
              label: "대진표 확정",
              onClick: handleConfirmBracket,
              variant: "primary",
              disabled: participantCount === 0,
            },
          ]}
        />

        <div className="builder-layout">
          <div className="builder-layout__sidebar">
            <ParticipantBulkInput
              mode={setup.mode}
              remainingSlots={remainingSlots}
              singleValue={singleValue}
              bulkValue={bulkValue}
              selectedSeed={
                selectedSeed
                  ? {
                      seedIndex: selectedSeed.seedIndex,
                      currentLabel: selectedSeed.name,
                      isEmpty: selectedSeed.isEmpty,
                    }
                  : null
              }
              seedEditorValue={seedEditorValue}
              onSingleChange={setSingleValue}
              onBulkChange={setBulkValue}
              onSeedEditorChange={setSeedEditorValue}
              onAddSingle={handleAddSingle}
              onAddBulk={handleAddBulk}
              onApplySeedEdit={handleApplySeedEdit}
              onClearSelectedSeed={() => {
                if (selectedSeedIndex !== null) {
                  clearSeed(selectedSeedIndex);
                }
              }}
            />

            <ParticipantList
              participants={participants}
              duplicateNames={duplicateNames}
              onRemove={removeParticipant}
            />
          </div>

          <section className="panel bracket-panel">
            <div className="panel__header">
              <div>
                <h2 className="panel__title">브래킷 미리보기</h2>
                <p className="panel__description">
                  빈 슬롯은 자동으로 BYE로 처리됩니다. 우측 퀵 메뉴에서 확대,
                  축소, 초기화, 화면 맞춤을 사용할 수 있습니다.
                </p>
              </div>

              <div className="meta-chips">
                <span className="meta-chip">{participantCount}명 입력됨</span>
                <span className="meta-chip">{setup.size - participantCount}개 BYE</span>
              </div>
            </div>

            <BracketViewport
              contentWidth={bracketModel.width}
              contentHeight={bracketModel.height}
            >
              <BracketCanvas
                model={bracketModel}
                mode="builder"
                manualMode={setup.mode === "manual"}
                selectedSeedIndex={selectedSeedIndex}
                onSeedSelect={setSelectedSeedIndex}
              />
            </BracketViewport>
          </section>
        </div>
      </div>
    </main>
  );
}

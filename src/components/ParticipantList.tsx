import type { ListedParticipant } from "../types/tournament";

interface ParticipantListProps {
  participants: ListedParticipant[];
  duplicateNames: string[];
  onRemove: (participantId: string) => void;
}

export function ParticipantList({
  participants,
  duplicateNames,
  onRemove,
}: ParticipantListProps) {
  return (
    <section className="panel side-panel">
      <div className="panel__header">
        <div>
          <h2 className="panel__title">현재 참가자</h2>
          <p className="panel__description">
            추가된 참가자 {participants.length}명
          </p>
        </div>
      </div>

      {duplicateNames.length > 0 ? (
        <div className="info-banner">
          중복 이름이 포함되어 있습니다:
          {" "}
          {duplicateNames.join(", ")}
        </div>
      ) : null}

      <div className="participant-list">
        {participants.length === 0 ? (
          <div className="empty-state">
            참가자를 추가하면 브래킷 미리보기에 바로 반영됩니다.
          </div>
        ) : (
          participants.map((participant) => (
            <div className="participant-list__item" key={participant.id}>
              <div>
                <div className="participant-list__name">{participant.name}</div>
                <div className="participant-list__meta">
                  Seed {participant.seedIndex + 1}
                </div>
              </div>

              <button
                className="button button--ghost button--small"
                type="button"
                onClick={() => onRemove(participant.id)}
              >
                제거
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

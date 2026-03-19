import type { CSSProperties } from "react";

interface WinnerOverlayProps {
  winnerName: string;
  open: boolean;
  onClose: () => void;
}

function createPieceStyle(index: number): CSSProperties {
  return {
    ["--piece-left" as string]: `${4 + (index * 4) % 92}%`,
    ["--piece-delay" as string]: `${(index % 6) * 0.14}s`,
    ["--piece-duration" as string]: `${3.2 + (index % 5) * 0.2}s`,
    ["--piece-rotate" as string]: `${index * 16}deg`,
  };
}

export function WinnerOverlay({
  winnerName,
  open,
  onClose,
}: WinnerOverlayProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="winner-overlay" role="dialog" aria-modal="true">
      <div className="winner-overlay__confetti" aria-hidden="true">
        {Array.from({ length: 28 }, (_, index) => (
          <span
            className="winner-overlay__piece"
            key={`piece-${index}`}
            style={createPieceStyle(index)}
          />
        ))}
      </div>

      <div className="winner-overlay__card">
        <span className="pill-label">Champion</span>
        <h2 className="winner-overlay__title">{winnerName}</h2>
        <p className="winner-overlay__description">
          결승이 종료되었습니다. 우승자가 확정되어 브래킷에 강조 표시되었습니다.
        </p>
        <button className="button button--primary" type="button" onClick={onClose}>
          확인
        </button>
      </div>
    </div>
  );
}

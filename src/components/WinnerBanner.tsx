import { useMemo } from "react";
import type { Entrant } from "../types/tournament";
import ActionButtons from "./ActionButtons";

interface WinnerBannerProps {
  champion: Entrant | null;
  onReviewResults: () => void;
  visible: boolean;
}

function WinnerBanner({ champion, onReviewResults, visible }: WinnerBannerProps) {
  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, index) => ({
        color: ["#ff8a3d", "#ffd166", "#3dd9b8", "#64b5f6"][index % 4],
        delay: `${(index % 8) * 0.08}s`,
        duration: `${2.8 + (index % 5) * 0.24}s`,
        left: `${(index * 7) % 100}%`,
        rotate: `${(index % 6) * 28}deg`,
      })),
    [],
  );

  if (!visible || !champion) {
    return null;
  }

  return (
    <div className="winner-banner" role="dialog" aria-modal="true" aria-label="우승자 발표">
      <div className="winner-banner__confetti" aria-hidden="true">
        {confettiPieces.map((piece, index) => (
          <span
            className="winner-banner__piece"
            key={`confetti-${index}`}
            style={{
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              left: piece.left,
              transform: `rotate(${piece.rotate})`,
            }}
          />
        ))}
      </div>

      <div className="winner-banner__card">
        <p className="winner-banner__eyebrow">Champion</p>
        <h2 className="winner-banner__title">{champion.name}</h2>
        <p className="winner-banner__description">우승 발표를 닫고 현재 브래킷에서 최종 대진 결과를 계속 확인할 수 있습니다.</p>
        <ActionButtons actions={[{ label: "대진 결과 확인하기", onClick: onReviewResults, variant: "primary", stretch: true }]} />
      </div>
    </div>
  );
}

export default WinnerBanner;
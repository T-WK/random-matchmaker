import { memo, useEffect, useRef, useState } from "react";
import type { Entrant } from "../types/tournament";
import { getEntrantLabel } from "../utils/tournamentHelpers";

interface PlayerSlotProps {
  entrant: Entrant | null;
  editable?: boolean;
  isSelectable?: boolean;
  isSpotlight?: boolean;
  isWinner?: boolean;
  onChange?: (value: string) => void;
  onSelect?: () => void;
}

const PlayerSlot = memo(function PlayerSlot({
  entrant,
  editable = false,
  isSelectable = false,
  isSpotlight = false,
  isWinner = false,
  onChange,
  onSelect,
}: PlayerSlotProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const signature = entrant ? `${entrant.id}:${entrant.kind}:${entrant.name}` : "pending";
  const previousSignature = useRef(signature);

  useEffect(() => {
    if (editable) {
      previousSignature.current = signature;
      return undefined;
    }

    if (previousSignature.current !== signature) {
      setIsAnimating(true);
      previousSignature.current = signature;
      const timer = window.setTimeout(() => setIsAnimating(false), 520);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [editable, signature]);

  const kind = entrant?.kind ?? "pending";
  const className = [
    "player-slot",
    `player-slot--${kind}`,
    isSelectable ? "player-slot--selectable" : "",
    isSpotlight ? "player-slot--spotlight" : "",
    isWinner ? "player-slot--winner" : "",
    isAnimating ? "player-slot--animate" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (editable && entrant) {
    return (
      <label className={className}>
        <span className="sr-only">참가자 이름</span>
        <input
          className="player-slot__input"
          maxLength={24}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder="이름 입력"
          type="text"
          value={entrant.kind === "participant" ? entrant.name : ""}
        />
      </label>
    );
  }

  if (isSelectable && entrant?.kind === "participant") {
    return (
      <button className={className} onClick={onSelect} type="button">
        <span className="player-slot__name">{getEntrantLabel(entrant)}</span>
        <span className="player-slot__hint">승자 선택</span>
      </button>
    );
  }

  return (
    <div className={className}>
      <span className="player-slot__name">{getEntrantLabel(entrant)}</span>
      <span className="player-slot__hint">
        {entrant?.kind === "bye" ? "자동 진출" : entrant?.kind === "participant" && isWinner ? "선택됨" : ""}
      </span>
    </div>
  );
});

export default PlayerSlot;

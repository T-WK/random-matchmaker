import { memo } from "react";

import type { SlotViewModel } from "../types/tournament";

interface PlayerSlotProps {
  slot: SlotViewModel;
  isActive?: boolean;
  isInteractive?: boolean;
  onClick?: () => void;
}

export const PlayerSlot = memo(function PlayerSlot({
  slot,
  isActive = false,
  isInteractive = false,
  onClick,
}: PlayerSlotProps) {
  const className = [
    "player-slot",
    slot.isBye ? "player-slot--bye" : "",
    slot.isWinner ? "player-slot--winner" : "",
    slot.autoAdvanced ? "player-slot--auto" : "",
    slot.isPending ? "player-slot--pending" : "",
    isActive ? "player-slot--active" : "",
    isInteractive ? "player-slot--interactive" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <div className="player-slot__main">
        <span className="player-slot__name">{slot.label}</span>
        {slot.seedIndex !== undefined ? (
          <span className="player-slot__seed">S{slot.seedIndex + 1}</span>
        ) : null}
      </div>
      <div className="player-slot__badges">
        {slot.isBye ? <span className="slot-badge">BYE</span> : null}
        {slot.autoAdvanced && !slot.isBye ? (
          <span className="slot-badge slot-badge--accent">AUTO</span>
        ) : null}
        {slot.isWinner && !slot.isBye ? (
          <span className="slot-badge slot-badge--success">WIN</span>
        ) : null}
        {slot.isPending ? <span className="slot-badge">TBD</span> : null}
      </div>
    </>
  );

  if (isInteractive) {
    return (
      <button className={className} type="button" onClick={onClick}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
});

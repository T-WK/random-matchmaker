import { memo } from "react";

import type { BracketRenderModel } from "../types/tournament";
import { BracketColumn } from "./BracketColumn";

interface BracketCanvasProps {
  model: BracketRenderModel;
  mode: "builder" | "play";
  manualMode?: boolean;
  selectedSeedIndex?: number | null;
  onSeedSelect?: (seedIndex: number) => void;
  onWinnerSelect?: (matchId: string, entrantId: string) => void;
}

export const BracketCanvas = memo(function BracketCanvas({
  model,
  mode,
  manualMode = false,
  selectedSeedIndex = null,
  onSeedSelect,
  onWinnerSelect,
}: BracketCanvasProps) {
  return (
    <div
      className="bracket-canvas"
      style={{
        width: `${model.width}px`,
        height: `${model.height}px`,
      }}
    >
      <svg
        className="bracket-canvas__lines"
        width={model.width}
        height={model.height}
        viewBox={`0 0 ${model.width} ${model.height}`}
        preserveAspectRatio="none"
      >
        {model.connections.map((connection) => {
          const middleX = connection.fromX + (connection.toX - connection.fromX) / 2;
          const path = `M ${connection.fromX} ${connection.fromY} H ${middleX} V ${connection.toY} H ${connection.toX}`;

          return <path className="bracket-line" d={path} key={connection.id} />;
        })}
      </svg>

      {model.rounds.map((round) => (
        <BracketColumn
          key={round.id}
          round={round}
          mode={mode}
          manualMode={manualMode}
          selectedSeedIndex={selectedSeedIndex}
          onSeedSelect={onSeedSelect}
          onWinnerSelect={onWinnerSelect}
        />
      ))}
    </div>
  );
});

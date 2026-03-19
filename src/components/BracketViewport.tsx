import { type ReactNode } from "react";

import { useBracketViewport } from "../hooks/useBracketViewport";
import { FloatingQuickMenu } from "./FloatingQuickMenu";

interface BracketViewportProps {
  contentWidth: number;
  contentHeight: number;
  children: ReactNode;
}

export function BracketViewport({
  contentWidth,
  contentHeight,
  children,
}: BracketViewportProps) {
  const {
    containerRef,
    transform,
    zoomIn,
    zoomOut,
    resetView,
    fitToScreen,
    handlePointerDown,
    handlePointerMove,
    stopDragging,
    handleWheel,
  } = useBracketViewport({
    width: contentWidth,
    height: contentHeight,
  });

  return (
    <div className="bracket-viewport-shell">
      <div
        ref={containerRef}
        className="bracket-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onWheel={handleWheel}
      >
        <div
          className="bracket-viewport__stage"
          style={{
            width: `${contentWidth}px`,
            height: `${contentHeight}px`,
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          }}
        >
          {children}
        </div>
      </div>

      <FloatingQuickMenu
        scale={transform.scale}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onReset={resetView}
        onFit={fitToScreen}
      />
    </div>
  );
}

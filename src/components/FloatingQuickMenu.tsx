import { useState } from "react";

interface FloatingQuickMenuProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onFit: () => void;
}

export function FloatingQuickMenu({
  scale,
  onZoomIn,
  onZoomOut,
  onReset,
  onFit,
}: FloatingQuickMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside className={`quick-menu ${isOpen ? "quick-menu--open" : ""}`}>
      <button
        className="quick-menu__toggle"
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
      >
        {isOpen ? "접기" : "보기"}
      </button>

      {isOpen ? (
        <div className="quick-menu__panel">
          <div className="quick-menu__scale">
            {Math.round(scale * 100)}%
          </div>
          <button className="quick-menu__button" type="button" onClick={onZoomIn}>
            확대
          </button>
          <button className="quick-menu__button" type="button" onClick={onZoomOut}>
            축소
          </button>
          <button className="quick-menu__button" type="button" onClick={onReset}>
            초기 위치
          </button>
          <button className="quick-menu__button" type="button" onClick={onFit}>
            화면 맞춤
          </button>
        </div>
      ) : null}
    </aside>
  );
}

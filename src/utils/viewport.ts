import type { ViewportTransform } from "../types/tournament";

export const MIN_VIEWPORT_SCALE = 0.35;
export const MAX_VIEWPORT_SCALE = 2.4;

export function clampNumber(
  value: number,
  minValue: number,
  maxValue: number,
): number {
  return Math.min(maxValue, Math.max(minValue, value));
}

export function createInitialViewportTransform(): ViewportTransform {
  return {
    x: 72,
    y: 72,
    scale: 1,
  };
}

export function zoomAtPoint(
  currentTransform: ViewportTransform,
  nextScale: number,
  pointX: number,
  pointY: number,
): ViewportTransform {
  const contentX = (pointX - currentTransform.x) / currentTransform.scale;
  const contentY = (pointY - currentTransform.y) / currentTransform.scale;

  return {
    scale: nextScale,
    x: pointX - contentX * nextScale,
    y: pointY - contentY * nextScale,
  };
}

export function createFitTransform(
  viewportWidth: number,
  viewportHeight: number,
  contentWidth: number,
  contentHeight: number,
  padding = 48,
): ViewportTransform {
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return createInitialViewportTransform();
  }

  const fittedScale = clampNumber(
    Math.min(
      (viewportWidth - padding * 2) / contentWidth,
      (viewportHeight - padding * 2) / contentHeight,
      1,
    ),
    MIN_VIEWPORT_SCALE,
    MAX_VIEWPORT_SCALE,
  );

  return {
    scale: fittedScale,
    x: (viewportWidth - contentWidth * fittedScale) / 2,
    y: (viewportHeight - contentHeight * fittedScale) / 2,
  };
}

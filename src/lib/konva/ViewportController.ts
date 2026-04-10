import type { LayoutBounds, LayoutViewState } from '$lib/types/bracket';

export interface ViewportDimensions {
  width: number;
  height: number;
}

export class ViewportController {
  static readonly minScale = 0.35;
  static readonly maxScale = 2.4;

  static clampScale(scale: number): number {
    return Math.max(this.minScale, Math.min(this.maxScale, scale));
  }

  static zoomAtPoint(
    state: LayoutViewState,
    pointer: { x: number; y: number },
    factor: number
  ): LayoutViewState {
    const nextScale = this.clampScale(state.scale * factor);
    const worldX = (pointer.x - state.x) / state.scale;
    const worldY = (pointer.y - state.y) / state.scale;

    return {
      scale: nextScale,
      x: pointer.x - worldX * nextScale,
      y: pointer.y - worldY * nextScale
    };
  }

  static fitToBounds(
    bounds: LayoutBounds,
    viewport: ViewportDimensions,
    padding = 48
  ): LayoutViewState {
    const availableWidth = Math.max(1, viewport.width - padding * 2);
    const availableHeight = Math.max(1, viewport.height - padding * 2);
    const scale = this.clampScale(
      Math.min(availableWidth / bounds.width, availableHeight / bounds.height)
    );

    return {
      scale,
      x: (viewport.width - bounds.width * scale) / 2 - bounds.x * scale,
      y: (viewport.height - bounds.height * scale) / 2 - bounds.y * scale
    };
  }

  static reset(): LayoutViewState {
    return {
      x: 48,
      y: 48,
      scale: 1
    };
  }
}

import { writable } from 'svelte/store';

import { ViewportController } from '$lib/konva/ViewportController';
import type { LayoutBounds, LayoutViewState } from '$lib/types/bracket';

export interface ViewportState extends LayoutViewState {
  width: number;
  height: number;
}

const initialState: ViewportState = {
  width: 0,
  height: 0,
  x: 0,
  y: 0,
  scale: 1
};

function createViewportStore() {
  const { subscribe, set, update } = writable<ViewportState>(initialState);

  return {
    subscribe,
    resetStore() {
      set(initialState);
    },
    setViewportSize(width: number, height: number) {
      update((state) => ({ ...state, width, height }));
    },
    setTransform(transform: LayoutViewState) {
      update((state) => ({ ...state, ...transform }));
    },
    zoomAt(pointer: { x: number; y: number }, factor: number) {
      update((state) => ({
        ...state,
        ...ViewportController.zoomAtPoint(state, pointer, factor)
      }));
    },
    zoomBy(step: number) {
      update((state) => {
        const center = {
          x: state.width / 2,
          y: state.height / 2
        };

        return {
          ...state,
          ...ViewportController.zoomAtPoint(state, center, step)
        };
      });
    },
    panBy(deltaX: number, deltaY: number) {
      update((state) => ({
        ...state,
        x: state.x + deltaX,
        y: state.y + deltaY
      }));
    },
    fit(bounds: LayoutBounds, padding = 56) {
      update((state) => ({
        ...state,
        ...ViewportController.fitToBounds(bounds, state, padding)
      }));
    },
    resetView() {
      update((state) => ({
        ...state,
        ...ViewportController.reset()
      }));
    }
  };
}

export const viewportStore = createViewportStore();

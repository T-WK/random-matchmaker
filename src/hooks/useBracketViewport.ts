import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";

import type { ViewportTransform } from "../types/tournament";
import {
  MAX_VIEWPORT_SCALE,
  MIN_VIEWPORT_SCALE,
  clampNumber,
  createFitTransform,
  createInitialViewportTransform,
  zoomAtPoint,
} from "../utils/viewport";

interface ContentSize {
  width: number;
  height: number;
}

interface DragState {
  pointerId: number;
  originX: number;
  originY: number;
  startX: number;
  startY: number;
}

export function useBracketViewport(contentSize: ContentSize) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<DragState | null>(null);
  const [transform, setTransform] = useState<ViewportTransform>(() =>
    createInitialViewportTransform(),
  );

  const fitToScreen = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    setTransform(
      createFitTransform(
        container.clientWidth,
        container.clientHeight,
        contentSize.width,
        contentSize.height,
      ),
    );
  }, [contentSize.height, contentSize.width]);

  const resetView = useCallback(() => {
    setTransform(createInitialViewportTransform());
  }, []);

  useEffect(() => {
    fitToScreen();
  }, [contentSize.height, contentSize.width, fitToScreen]);

  const applyScale = useCallback(
    (nextScale: number, pointX?: number, pointY?: number) => {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const anchorX = pointX ?? containerRect.width / 2;
      const anchorY = pointY ?? containerRect.height / 2;

      setTransform((currentTransform) =>
        zoomAtPoint(
          currentTransform,
          clampNumber(nextScale, MIN_VIEWPORT_SCALE, MAX_VIEWPORT_SCALE),
          anchorX,
          anchorY,
        ),
      );
    },
    [],
  );

  const zoomIn = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    applyScale(
      transform.scale * 1.16,
      container.clientWidth / 2,
      container.clientHeight / 2,
    );
  }, []);

  const zoomOut = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    applyScale(
      transform.scale / 1.16,
      container.clientWidth / 2,
      container.clientHeight / 2,
    );
  }, [applyScale, transform.scale]);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 && event.pointerType !== "touch") {
        return;
      }

      event.currentTarget.setPointerCapture(event.pointerId);
      dragStateRef.current = {
        pointerId: event.pointerId,
        originX: event.clientX,
        originY: event.clientY,
        startX: transform.x,
        startY: transform.y,
      };
    },
    [transform.x, transform.y],
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const dragState = dragStateRef.current;

      if (!dragState || dragState.pointerId !== event.pointerId) {
        return;
      }

      setTransform((currentTransform) => ({
        ...currentTransform,
        x: dragState.startX + (event.clientX - dragState.originX),
        y: dragState.startY + (event.clientY - dragState.originY),
      }));
    },
    [],
  );

  const stopDragging = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (dragStateRef.current?.pointerId === event.pointerId) {
        dragStateRef.current = null;
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [],
  );

  const handleWheel = useCallback(
    (event: ReactWheelEvent<HTMLDivElement>) => {
      event.preventDefault();

      const nextScale =
        event.deltaY < 0 ? transform.scale * 1.08 : transform.scale / 1.08;

      applyScale(nextScale, event.nativeEvent.offsetX, event.nativeEvent.offsetY);
    },
    [applyScale, transform.scale],
  );

  return useMemo(
    () => ({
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
    }),
    [
      fitToScreen,
      handlePointerDown,
      handlePointerMove,
      handleWheel,
      resetView,
      stopDragging,
      transform,
      zoomIn,
      zoomOut,
    ],
  );
}

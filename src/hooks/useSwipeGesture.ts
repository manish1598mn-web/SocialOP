import { useState, useRef, useCallback, useEffect } from 'react';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right' | null;

export interface SwipeGestureConfig {
  threshold?: number; // Minimum pixels to commit a swipe (default: 75)
  horizontalThreshold?: number; // Minimum pixels for left/right swipe (default: 85)
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  disabled?: boolean;
}

export interface SwipeGestureState {
  deltaX: number;
  deltaY: number;
  isSwiping: boolean;
  direction: SwipeDirection;
  progress: number;
  reset: () => void;
  handlers: {
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: () => void;
    onTouchCancel: () => void;
    onMouseDown: (e: React.MouseEvent) => void;
    onWheel: (e: React.WheelEvent) => void;
  };
}

export const useSwipeGesture = ({
  threshold = 75,
  horizontalThreshold = 85,
  onSwipeUp,
  onSwipeDown,
  onSwipeLeft,
  onSwipeRight,
  disabled = false
}: SwipeGestureConfig = {}): SwipeGestureState => {
  const [deltaX, setDeltaX] = useState(0);
  const [deltaY, setDeltaY] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [direction, setDirection] = useState<SwipeDirection>(null);

  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const isMouseDownRef = useRef(false);
  const wheelLockRef = useRef(false);
  const wheelTimeoutRef = useRef<number | null>(null);

  const reset = useCallback(() => {
    setDeltaX(0);
    setDeltaY(0);
    setIsSwiping(false);
    setDirection(null);
    startPosRef.current = null;
    isMouseDownRef.current = false;
  }, []);

  const evaluateCommit = useCallback((dx: number, dy: number) => {
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    // Prefer vertical swipe if vertical delta exceeds horizontal or vice versa
    if (absY >= threshold && absY > absX * 1.1) {
      if (dy < 0) {
        onSwipeUp?.();
      } else {
        onSwipeDown?.();
      }
    } else if (absX >= horizontalThreshold && absX > absY * 1.1) {
      if (dx < 0) {
        onSwipeLeft?.();
      } else {
        onSwipeRight?.();
      }
    }
    reset();
  }, [threshold, horizontalThreshold, onSwipeUp, onSwipeDown, onSwipeLeft, onSwipeRight, reset]);

  // Touch Handlers
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (disabled) return;
    const touch = e.touches[0];
    startPosRef.current = { x: touch.clientX, y: touch.clientY };
    setIsSwiping(true);
  }, [disabled]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (disabled || !startPosRef.current) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startPosRef.current.x;
    const dy = touch.clientY - startPosRef.current.y;

    setDeltaX(dx);
    setDeltaY(dy);

    if (Math.abs(dy) > Math.abs(dx)) {
      setDirection(dy < 0 ? 'up' : 'down');
    } else if (Math.abs(dx) > 10) {
      setDirection(dx < 0 ? 'left' : 'right');
    }
  }, [disabled]);

  const onTouchEnd = useCallback(() => {
    if (disabled || !startPosRef.current) {
      reset();
      return;
    }
    evaluateCommit(deltaX, deltaY);
  }, [disabled, deltaX, deltaY, evaluateCommit, reset]);

  // Mouse Drag Handlers (for desktop drag simulation)
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled || e.button !== 0) return;
    // Don't intercept button or input clicks
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select')) return;

    startPosRef.current = { x: e.clientX, y: e.clientY };
    isMouseDownRef.current = true;
    setIsSwiping(true);
  }, [disabled]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isMouseDownRef.current || !startPosRef.current || disabled) return;
      const dx = e.clientX - startPosRef.current.x;
      const dy = e.clientY - startPosRef.current.y;

      setDeltaX(dx);
      setDeltaY(dy);

      if (Math.abs(dy) > Math.abs(dx)) {
        setDirection(dy < 0 ? 'up' : 'down');
      } else if (Math.abs(dx) > 10) {
        setDirection(dx < 0 ? 'left' : 'right');
      }
    };

    const handleMouseUp = () => {
      if (isMouseDownRef.current) {
        isMouseDownRef.current = false;
        evaluateCommit(deltaX, deltaY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [disabled, deltaX, deltaY, evaluateCommit]);

  // Wheel Handler for Trackpads & Mouse wheels
  const onWheel = useCallback((e: React.WheelEvent) => {
    if (disabled || wheelLockRef.current) return;

    // Filter small noise
    if (Math.abs(e.deltaY) < 30) return;

    wheelLockRef.current = true;
    if (e.deltaY > 0) {
      onSwipeUp?.(); // Scrolled down = advance to next challenge
    } else {
      onSwipeDown?.(); // Scrolled up = go to previous challenge
    }

    if (wheelTimeoutRef.current) {
      window.clearTimeout(wheelTimeoutRef.current);
    }
    wheelTimeoutRef.current = window.setTimeout(() => {
      wheelLockRef.current = false;
    }, 450); // 450ms cooldown to avoid triggering multiple slides
  }, [disabled, onSwipeUp, onSwipeDown]);

  // Progress toward vertical threshold
  const progress = Math.min(1, Math.abs(deltaY) / threshold);

  return {
    deltaX,
    deltaY,
    isSwiping,
    direction,
    progress,
    reset,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: reset,
      onMouseDown,
      onWheel
    }
  };
};

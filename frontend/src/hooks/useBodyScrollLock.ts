import { useEffect } from 'react';

/**
 * Locks document body scroll while an overlay/modal is open (prevents iOS WebKit background scroll).
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    const scrollY = window.scrollY;
    const previousStyle = document.body.style.cssText;

    Object.assign(document.body.style, {
      position: 'fixed',
      top: `-${scrollY}px`,
      left: '0',
      right: '0',
      overflow: 'hidden',
    });

    return () => {
      document.body.style.cssText = previousStyle;
      window.scrollTo?.(0, scrollY);
    };
  }, [locked]);
}

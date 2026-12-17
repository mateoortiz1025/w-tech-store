import { renderHook } from '@testing-library/react';
import { useBodyScrollLock } from './useBodyScrollLock';

describe('useBodyScrollLock', () => {
  it('locks body scroll when active and restores style on unmount', () => {
    document.body.style.cssText = 'color: red;';
    const scrollToMock = jest.fn();
    Object.defineProperty(window, 'scrollTo', {
      value: scrollToMock,
      configurable: true,
    });

    const { unmount } = renderHook(() => useBodyScrollLock(true));

    expect(document.body.style.position).toBe('fixed');
    expect(document.body.style.overflow).toBe('hidden');

    unmount();

    expect(document.body.style.cssText).toBe('color: red;');
    expect(scrollToMock).toHaveBeenCalledWith(0, 0);
  });
});

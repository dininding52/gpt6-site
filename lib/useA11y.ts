'use client';

import { useEffect, useState } from 'react';

/** DOM event fired whenever the low-vision mode is switched on or off. */
export const A11Y_EVENT = 'gpt6:a11y';

/** Tracks `<html data-a11y="on">`, which is set before paint by the boot script. */
export function useA11yEnabled() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const sync = () => setEnabled(document.documentElement.dataset.a11y === 'on');
    sync();
    window.addEventListener(A11Y_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(A11Y_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return enabled;
}

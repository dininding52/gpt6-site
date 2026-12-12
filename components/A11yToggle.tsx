'use client';

import { useCallback, useEffect, useState } from 'react';
import { AArrowDown, AArrowUp, Accessibility } from 'lucide-react';
import { A11Y_EVENT, useA11yEnabled } from '@/lib/useA11y';

const BODY_SIZE = { 1: 19, 2: 21, 3: 24 } as const;

export default function A11yToggle() {
  const enabled = useA11yEnabled();
  const [level, setLevel] = useState<1 | 2 | 3>(2);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const stored = Number(document.documentElement.dataset.a11yText);
    if (stored === 1 || stored === 2 || stored === 3) setLevel(stored);
  }, []);

  const apply = useCallback((next: boolean, nextLevel: 1 | 2 | 3) => {
    const root = document.documentElement;
    if (next) {
      root.dataset.a11y = 'on';
      root.dataset.a11yText = String(nextLevel);
    } else {
      delete root.dataset.a11y;
      delete root.dataset.a11yText;
    }
    try {
      localStorage.setItem('gpt6-a11y', next ? '1' : '0');
      localStorage.setItem('gpt6-a11y-text', String(nextLevel));
    } catch {}
    window.dispatchEvent(new Event(A11Y_EVENT));
  }, []);

  const toggle = useCallback(() => {
    const next = !enabled;
    apply(next, level);
    setStatus(next
      ? 'Режим для слабовидящих включён: крупный текст, высокий контраст, без анимации и 3D.'
      : 'Обычный вид включён.');
  }, [apply, enabled, level]);

  const changeLevel = (delta: number) => {
    const next = Math.min(3, Math.max(1, level + delta)) as 1 | 2 | 3;
    if (next === level) return;
    setLevel(next);
    apply(true, next);
    setStatus(`Размер текста: ${BODY_SIZE[next]} px.`);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== 'a' && event.code !== 'KeyA') return;
      event.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle]);

  return <>
    <div className="a11y-tools" role="group" aria-label="Режим для слабовидящих">
      <button
        type="button"
        className="a11y-toggle"
        aria-pressed={enabled}
        aria-label={enabled ? 'Выключить режим для слабовидящих' : 'Включить режим для слабовидящих'}
        title="Клавиши Alt+A — включить или выключить режим"
        onClick={toggle}
      >
        <Accessibility size={18} aria-hidden="true" />
        <span>{enabled ? 'Обычный вид' : 'Слабовидящим'}</span>
      </button>
      {enabled && <span className="a11y-size" role="group" aria-label="Размер текста">
        <button type="button" onClick={() => changeLevel(-1)} disabled={level === 1} aria-label="Уменьшить текст">
          <AArrowDown size={16} aria-hidden="true" />
        </button>
        <span aria-hidden="true">{BODY_SIZE[level]}px</span>
        <button type="button" onClick={() => changeLevel(1)} disabled={level === 3} aria-label="Увеличить текст">
          <AArrowUp size={16} aria-hidden="true" />
        </button>
      </span>}
    </div>
    <p className="visually-hidden" role="status">{status}</p>
  </>;
}

'use client';

import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

const WATERMARK_QUIPS = [
  'Built by Gemini',
  'CSP Survivor',
  'No-Store Gang',
  'HL3? Soon™',
  'Gemini',
];

const GEMINI_COLORS = ['#4285F4', '#9B72CB', '#D96570', '#a4d007', '#38bdf8'];

function fireGeminiConfetti() {
  try {
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.85 },
      colors: GEMINI_COLORS,
    });
  } catch {
    // Ignore if canvas-confetti is unavailable
  }
}

export function GeminiWatermark() {
  const [quipIndex, setQuipIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const konamiPos = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 4200);
  };

  useEffect(() => {
    // 1. Site-wide DevTools console greeting (once per page load)
    const g = window as unknown as {
      __ZEDF_GREETED__?: boolean;
      __ZEDF__?: {
        miracle: () => string;
        lore: () => string;
      };
    };

    if (!g.__ZEDF_GREETED__) {
      g.__ZEDF_GREETED__ = true;
      console.info(
        '%c✨ ZEDF.CO.UK %c Built with Google Gemini (Antigravity)',
        'background: linear-gradient(90deg, #4285F4, #9B72CB, #D96570); color: #fff; font-weight: 800; padding: 3px 8px; border-radius: 6px;',
        'color: #94a3b8; font-weight: 600;'
      );
      console.info(
        '%cPsst:%c Try the Konami Code (↑↑↓↓←→←→BA) anywhere, or run %cwindow.__ZEDF__.lore()%c in console.',
        'color: #38bdf8; font-weight: 700;',
        'color: #cbd5e1;',
        'color: #a4d007; font-family: monospace;',
        'color: #cbd5e1;'
      );
    }

    g.__ZEDF__ = {
      miracle: () => {
        fireGeminiConfetti();
        showToast('✨ Miracle triggered from DevTools!');
        return '✨ Praise Lord GabeN & Gemini!';
      },
      lore: () => {
        const story =
          'Lore: Once upon a time, public/_headers silently overruled worker/index.ts CSP, and Cloudflare edge-cached totalSeconds: 0. Both bosses were defeated.';
        console.info(`%c${story}`, 'color: #a4d007; font-style: italic;');
        return story;
      },
    };

    // 2. Site-wide Konami Code listener
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      const expected = KONAMI_SEQUENCE[konamiPos.current];
      if (e.key.toLowerCase() === expected.toLowerCase()) {
        konamiPos.current += 1;
        if (konamiPos.current === KONAMI_SEQUENCE.length) {
          konamiPos.current = 0;
          fireGeminiConfetti();
          showToast('✨ Konami Miracle Unlocked — Built with Gemini!');
        }
      } else {
        konamiPos.current = e.key === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const handleWatermarkClick = () => {
    const next = (quipIndex + 1) % WATERMARK_QUIPS.length;
    setQuipIndex(next);
    if (next === WATERMARK_QUIPS.length - 1) {
      fireGeminiConfetti();
      showToast('✨ You found the Gemini watermark easter egg!');
    }
  };

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] pointer-events-none select-none px-4 py-2 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/15 shadow-[0_8px_30px_rgba(66,133,244,0.35)] text-xs font-semibold text-white tracking-wide animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {toastMessage}
        </div>
      )}

      <button
        type="button"
        onClick={handleWatermarkClick}
        title="Built with Google Gemini"
        data-easter-egg="built-with-gemini-and-csp-tears"
        className="fixed bottom-3 right-3 z-50 select-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/55 hover:bg-slate-900/80 backdrop-blur-md border border-white/10 hover:border-white/25 shadow-sm text-[11px] font-medium tracking-wide text-white/65 hover:text-white/95 transition-all cursor-pointer"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <defs>
            <linearGradient id="gemini-sparkle-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="50%" stopColor="#9B72CB" />
              <stop offset="100%" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            d="M12 2C12 7.52285 16.4772 12 22 12C16.4772 12 12 16.4772 12 22C12 16.4772 7.52285 12 2 12C7.52285 12 12 7.52285 12 2Z"
            fill="url(#gemini-sparkle-grad)"
          />
        </svg>
        <span>{WATERMARK_QUIPS[quipIndex]}</span>
      </button>
    </>
  );
}

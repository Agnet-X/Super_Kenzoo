import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { createGameConfig } from './game/GameConfig';

const GAME_CONTROL_KEYS = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

function checkIsPortraitMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isPortrait = h > w;
  if (!isPortrait) return false;

  const hasTouch =
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches;

  return hasTouch || w <= 820;
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(() => checkIsPortraitMobile());
  const [dismissedPortrait, setDismissedPortrait] = useState(false);

  useEffect(() => {
    const preventScroll = (e: KeyboardEvent) => {
      if (GAME_CONTROL_KEYS.has(e.code)) {
        e.preventDefault();
      }
    };
    const ensureFocus = () => {
      window.focus();
    };
    window.addEventListener('keydown', preventScroll, { passive: false });
    window.addEventListener('pointerdown', ensureFocus);

    if (containerRef.current) {
      gameRef.current = new Phaser.Game(createGameConfig(containerRef.current));
      window.focus();
    }

    const updateOrientation = () => {
      const portrait = checkIsPortraitMobile();
      setIsPortraitMobile(portrait);
      if (!portrait) {
        setDismissedPortrait(false);
      }
      // Give mobile browsers a moment to settle innerWidth/innerHeight after rotation
      window.setTimeout(() => {
        gameRef.current?.scale.refresh();
      }, 120);
    };

    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    window.screen?.orientation?.addEventListener?.('change', updateOrientation);

    return () => {
      window.removeEventListener('keydown', preventScroll);
      window.removeEventListener('pointerdown', ensureFocus);
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
      window.screen?.orientation?.removeEventListener?.('change', updateOrientation);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  const showRotatePrompt = isPortraitMobile && !dismissedPortrait;

  return (
    <div id="game-container" ref={containerRef}>
      {showRotatePrompt && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="تدوير الشاشة بالعرض"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 px-6 text-center backdrop-blur-md"
          style={{ fontFamily: "'Cairo', 'Outfit', sans-serif" }}
        >
          <div className="relative flex w-full max-w-sm flex-col items-center rounded-2xl border-2 border-amber-400/80 bg-[#1e1038]/95 px-6 py-8 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
            {/* Animated Phone Rotate Icon */}
            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-2xl border border-pink-400/40 bg-slate-900/90 shadow-inner">
              <svg
                viewBox="0 0 64 64"
                className="h-16 w-16 text-amber-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <g className="animate-phone-tilt">
                  <rect x="21" y="10" width="22" height="38" rx="4" className="fill-slate-800 stroke-amber-300" />
                  <circle cx="32" cy="42" r="1.6" className="fill-amber-300 stroke-none" />
                  <line x1="28" y1="14" x2="36" y2="14" className="stroke-sky-300" />
                </g>
                <path
                  d="M52 24a20 20 0 0 1-5 20"
                  className="stroke-pink-400"
                  strokeDasharray="4 3"
                />
                <polyline points="46,40 47,45 52,44" className="stroke-pink-400" />
              </svg>
            </div>

            <h1 className="mb-2 text-2xl font-black text-amber-300">
              لفي الموبايل بالعرض!
            </h1>
            <p className="mb-5 text-base font-bold leading-relaxed text-slate-100">
              اللعبة مصممة بالوضع الأفقي عشان الشاشة تكبر وتظهَر زراير اللعب والتحكم بوضوح.
            </p>

            <div className="mb-5 flex items-center gap-2 rounded-xl border border-sky-400/40 bg-slate-900/80 px-4 py-2.5 text-sm font-bold text-sky-300">
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>اقلبي التليفون 90° وتلعبِي فوراً</span>
            </div>

            <button
              type="button"
              onClick={() => setDismissedPortrait(true)}
              className="rounded-lg border border-slate-600/70 bg-slate-800/80 px-4 py-2 text-xs font-bold text-slate-300 transition active:scale-95 hover:bg-slate-700"
            >
              المتابعة بالوضع الحالي
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

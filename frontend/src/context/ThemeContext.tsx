import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'light' | 'dark';

export interface ThemeChangeOrigin {
  x: number;
  y: number;
}

interface ThemeContextType {
  theme: Theme;
  toggleTheme: (origin?: ThemeChangeOrigin) => void;
  setTheme: (theme: Theme, origin?: ThemeChangeOrigin) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

function applyThemeToDom(next: Theme) {
  const root = document.documentElement;
  if (next === 'dark') {
    root.classList.add('dark');
    document.body.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    document.body.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
    root.style.colorScheme = 'light';
  }
  localStorage.setItem('talentbridge_theme', next);
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('talentbridge_theme');
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const transitionTimerRef = useRef<number | null>(null);
  const activeVtRef = useRef(false);
  const transitionIdRef = useRef(0);

  // Sync DOM on initial mount and any external state change
  useEffect(() => {
    if (activeVtRef.current) return;
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const runThemeChange = (next: Theme, origin?: ThemeChangeOrigin) => {
    if (next === theme) return;

    const root = document.documentElement;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as DocumentWithVT;

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    // 1. Primary path: Native View Transitions API — silky circular wave from clicked ☀/☾ + synced sunset/sunrise window beams
    if (!reducedMotion && typeof doc.startViewTransition === 'function') {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cx = origin?.x ?? vw - 180;
      const cy = origin?.y ?? 32;
      const endRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
      const dir = next === 'dark' ? 'to-night' : 'to-day';
      const myId = ++transitionIdRef.current;

      // Only promote the hero sunset/sunrise beam layer when the hero is genuinely framed at the top of the viewport (not covered by mobile menu or scrolled away)
      const beamEl = document.querySelector('.hero-atmosphere-beam') as HTMLElement | null;
      const beamRect = beamEl?.getBoundingClientRect();
      const hasVisibleHeroBeam = Boolean(
        beamRect &&
          beamRect.width > 0 &&
          beamRect.height > 0 &&
          beamRect.top <= 80 &&
          beamRect.bottom > vh * 0.45
      );

      activeVtRef.current = true;
      root.classList.remove('theme-transitioning');
      root.removeAttribute('data-vt-dir');
      root.removeAttribute('data-vt-beam');
      root.classList.add('vt-theme-active');

      const vt = doc.startViewTransition(() => {
        flushSync(() => {
          // Activate sunset/sunrise beam ONLY for the NEW snapshot so the OLD snapshot stays 100% clean
          root.setAttribute('data-vt-dir', dir);
          if (hasVisibleHeroBeam) {
            root.setAttribute('data-vt-beam', '1');
          }
          applyThemeToDom(next);
          setThemeState(next);
        });
      });

      vt.ready
        .then(() => {
          if (myId !== transitionIdRef.current) return;

          // Slow, cinematic Day <-> Night circular wave radiating outward from exact ☀/☾ button center
          root.animate(
            {
              clipPath: [
                `circle(0px at ${cx}px ${cy}px)`,
                `circle(${Math.ceil(endRadius)}px at ${cx}px ${cy}px)`,
              ],
            },
            {
              duration: 1450,
              easing: 'cubic-bezier(0.4, 0, 0.18, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );

          // Choreographed golden Sunset / Sunrise light rays blooming from studio windows in Top Layer (scale >= 1 to guarantee zero edge seams)
          if (hasVisibleHeroBeam) {
            try {
              root.animate(
                [
                  { opacity: 0, transform: 'scale(1.06)' },
                  { opacity: 1, transform: 'scale(1.02)', offset: 0.42 },
                  { opacity: 0.82, transform: 'scale(1.0)', offset: 0.72 },
                  { opacity: 0, transform: 'scale(1.0)' },
                ],
                {
                  duration: 1550,
                  easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
                  fill: 'forwards',
                  pseudoElement: '::view-transition-new(hero-atmosphere)',
                }
              );
            } catch {
              // Ignore if hero-atmosphere pseudo-element was not captured
            }
          }
        })
        .catch(() => {
          /* ignore interrupted transition */
        });

      vt.finished.finally(() => {
        if (myId !== transitionIdRef.current) return;
        root.classList.remove('vt-theme-active');
        root.removeAttribute('data-vt-dir');
        root.removeAttribute('data-vt-beam');
        activeVtRef.current = false;
      });
      return;
    }

    // 2. Graceful fallback for browsers without View Transitions API (or reduced motion)
    if (!reducedMotion) {
      root.removeAttribute('data-theme-dir');
      void root.offsetWidth;
      root.classList.add('theme-transitioning');
      root.setAttribute('data-theme-dir', next === 'dark' ? 'to-night' : 'to-day');
      transitionTimerRef.current = window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
        root.removeAttribute('data-theme-dir');
        transitionTimerRef.current = null;
      }, 1800);
    }
    applyThemeToDom(next);
    setThemeState(next);
  };

  const toggleTheme = (origin?: ThemeChangeOrigin) => {
    runThemeChange(theme === 'light' ? 'dark' : 'light', origin);
  };

  const setTheme = (newTheme: Theme, origin?: ThemeChangeOrigin) => {
    runThemeChange(newTheme, origin);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

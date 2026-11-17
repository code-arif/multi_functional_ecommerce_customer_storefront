'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type ColorSchemeId = 'default' | 'green' | 'soft-green' | 'sky-blue' | 'orange' | 'violet';
export type LayoutStyle = 'wide' | 'boxed';
export type BackgroundType = 'pattern' | 'image' | 'none';

export interface ColorSchemeConfig {
  id: ColorSchemeId;
  name: string;
  primary: string; // hex representation
  primaryRgb: string; // "216 55 62"
  hoverRgb: string;
  lightRgb: string;
  darkRgb: string;
}

export const COLOR_SCHEMES: Record<ColorSchemeId, ColorSchemeConfig> = {
  default: {
    id: 'default',
    name: 'Red (Default)',
    primary: '#d8373e',
    primaryRgb: '216 55 62',
    hoverRgb: '192 45 52',
    lightRgb: '253 232 233',
    darkRgb: '179 34 41',
  },
  green: {
    id: 'green',
    name: 'Green',
    primary: '#189f2b',
    primaryRgb: '24 159 43',
    hoverRgb: '20 133 36',
    lightRgb: '230 247 232',
    darkRgb: '16 112 30',
  },
  'soft-green': {
    id: 'soft-green',
    name: 'Soft-Green',
    primary: '#6bc59a',
    primaryRgb: '107 197 154',
    hoverRgb: '87 174 132',
    lightRgb: '239 249 244',
    darkRgb: '65 145 106',
  },
  'sky-blue': {
    id: 'sky-blue',
    name: 'Sky-Blue',
    primary: '#459fdd',
    primaryRgb: '69 159 221',
    hoverRgb: '49 134 194',
    lightRgb: '234 244 251',
    darkRgb: '35 110 165',
  },
  orange: {
    id: 'orange',
    name: 'Orange',
    primary: '#f39c12',
    primaryRgb: '243 156 18',
    hoverRgb: '214 137 16',
    lightRgb: '254 246 231',
    darkRgb: '185 115 10',
  },
  violet: {
    id: 'violet',
    name: 'Violet',
    primary: '#9b59b6',
    primaryRgb: '155 89 182',
    hoverRgb: '132 67 158',
    lightRgb: '245 238 248',
    darkRgb: '110 50 135',
  },
};

export const BG_PATTERNS = [
  '/images/bg-panel/bg-pettern/1.png',
  '/images/bg-panel/bg-pettern/2.png',
  '/images/bg-panel/bg-pettern/3.png',
  '/images/bg-panel/bg-pettern/4.png',
  '/images/bg-panel/bg-pettern/5.png',
  '/images/bg-panel/bg-pettern/6.png',
];

export const BG_IMAGES = [
  '/images/bg-panel/bg-img/01.jpg',
  '/images/bg-panel/bg-img/02.jpg',
  '/images/bg-panel/bg-img/03.jpg',
  '/images/bg-panel/bg-img/04.jpg',
  '/images/bg-panel/bg-img/05.jpg',
  '/images/bg-panel/bg-img/06.jpg',
];

interface ThemeState {
  colorScheme: ColorSchemeId;
  layoutStyle: LayoutStyle;
  bgType: BackgroundType;
  bgPattern: string | null;
  bgImage: string | null;
  isOpen: boolean;

  setColorScheme: (scheme: ColorSchemeId) => void;
  setLayoutStyle: (layout: LayoutStyle) => void;
  setBgPattern: (patternUrl: string) => void;
  setBgImage: (imageUrl: string) => void;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  resetTheme: () => void;
}

export function applyThemeToDom(
  colorScheme: ColorSchemeId,
  layoutStyle: LayoutStyle,
  bgType: BackgroundType,
  bgPattern: string | null,
  bgImage: string | null
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const config = COLOR_SCHEMES[colorScheme] || COLOR_SCHEMES.default;
  const root = document.documentElement;
  root.style.setProperty('--color-primary-rgb', config.primaryRgb);
  root.style.setProperty('--color-primary-hover-rgb', config.hoverRgb);
  root.style.setProperty('--color-primary-light-rgb', config.lightRgb);
  root.style.setProperty('--color-primary-dark-rgb', config.darkRgb);

  // Body layout & background handling
  const body = document.body;
  if (!body) return;

  if (layoutStyle === 'boxed') {
    body.classList.add('layout-boxed');
    body.classList.remove('layout-wide');

    if (bgType === 'pattern' && bgPattern) {
      body.style.backgroundImage = `url(${bgPattern})`;
      body.style.backgroundRepeat = 'repeat';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundAttachment = 'fixed';
      body.style.backgroundSize = 'auto';
    } else if (bgType === 'image' && bgImage) {
      body.style.backgroundImage = `url(${bgImage})`;
      body.style.backgroundRepeat = 'no-repeat';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundAttachment = 'fixed';
      body.style.backgroundSize = 'cover';
    } else {
      body.style.backgroundImage = '';
    }
  } else {
    body.classList.remove('layout-boxed');
    body.classList.add('layout-wide');
    body.style.backgroundImage = '';
    body.style.backgroundRepeat = '';
    body.style.backgroundPosition = '';
    body.style.backgroundAttachment = '';
    body.style.backgroundSize = '';
  }
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      colorScheme: 'default',
      layoutStyle: 'wide',
      bgType: 'none',
      bgPattern: null,
      bgImage: null,
      isOpen: false,

      setColorScheme: (scheme: ColorSchemeId) => {
        set({ colorScheme: scheme });
        const { layoutStyle, bgType, bgPattern, bgImage } = get();
        applyThemeToDom(scheme, layoutStyle, bgType, bgPattern, bgImage);
      },

      setLayoutStyle: (layout: LayoutStyle) => {
        const updates: Partial<ThemeState> = { layoutStyle: layout };
        if (layout === 'wide') {
          updates.bgType = 'none';
          updates.bgPattern = null;
          updates.bgImage = null;
        }
        set(updates);
        const { colorScheme, bgType, bgPattern, bgImage } = get();
        applyThemeToDom(
          colorScheme,
          layout,
          layout === 'wide' ? 'none' : bgType,
          layout === 'wide' ? null : bgPattern,
          layout === 'wide' ? null : bgImage
        );
      },

      setBgPattern: (patternUrl: string) => {
        set({ bgType: 'pattern', bgPattern: patternUrl, bgImage: null, layoutStyle: 'boxed' });
        const { colorScheme } = get();
        applyThemeToDom(colorScheme, 'boxed', 'pattern', patternUrl, null);
      },

      setBgImage: (imageUrl: string) => {
        set({ bgType: 'image', bgImage: imageUrl, bgPattern: null, layoutStyle: 'boxed' });
        const { colorScheme } = get();
        applyThemeToDom(colorScheme, 'boxed', 'image', null, imageUrl);
      },

      setOpen: (open: boolean) => set({ isOpen: open }),
      toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),

      resetTheme: () => {
        set({
          colorScheme: 'default',
          layoutStyle: 'wide',
          bgType: 'none',
          bgPattern: null,
          bgImage: null,
        });
        applyThemeToDom('default', 'wide', 'none', null, null);
      },
    }),
    {
      name: 'zshop_theme_settings',
      storage: createJSONStorage(() => ({
        getItem: (name: string) => {
          if (typeof window === 'undefined') return null;
          return localStorage.getItem(name);
        },
        setItem: (name: string, value: string) => {
          if (typeof window !== 'undefined') {
            localStorage.setItem(name, value);
          }
        },
        removeItem: (name: string) => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(name);
          }
        },
      })),
    }
  )
);

'use client';

import * as React from 'react';
import Image from 'next/image';
import { Settings, Check, RotateCcw, X } from 'lucide-react';
import {
  useThemeStore,
  COLOR_SCHEMES,
  ColorSchemeId,
  BG_PATTERNS,
  BG_IMAGES,
  applyThemeToDom,
} from '@/store/theme-store';
import { cn } from '@/lib/utils';

export const ThemeSettingsSwitcher: React.FC = () => {
  const [mounted, setMounted] = React.useState(false);
  const {
    colorScheme,
    layoutStyle,
    bgType,
    bgPattern,
    bgImage,
    isOpen,
    setColorScheme,
    setLayoutStyle,
    setBgPattern,
    setBgImage,
    toggleOpen,
    setOpen,
    resetTheme,
  } = useThemeStore();

  const panelRef = React.useRef<HTMLDivElement>(null);

  // Apply theme to DOM on mount once hydrated
  React.useEffect(() => {
    setMounted(true);
    applyThemeToDom(colorScheme, layoutStyle, bgType, bgPattern, bgImage);
  }, [colorScheme, layoutStyle, bgType, bgPattern, bgImage]);

  // Click outside to close panel
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, setOpen]);

  if (!mounted) return null;

  return (
    <div
      ref={panelRef}
      className={cn(
        'fixed top-24 sm:top-28 right-0 z-50 transition-transform duration-300 ease-in-out',
        isOpen ? 'translate-x-0' : 'translate-x-full'
      )}
    >
      {/* Floating Gear Icon Button sticking out on the left */}
      <button
        onClick={toggleOpen}
        aria-label="Toggle theme customizer"
        className="absolute -left-11 top-0 w-11 h-11 bg-surface border border-r-0 border-surface-border shadow-[-4px_2px_8px_rgba(0,0,0,0.1)] flex items-center justify-center text-primary hover:text-dark transition-colors focus:outline-none cursor-pointer group"
        title="Settings & Color Customizer"
      >
        <Settings
          size={20}
          className={cn(
            'text-primary transition-transform group-hover:rotate-90',
            !isOpen && 'animate-[spin_4s_linear_infinite]'
          )}
        />
      </button>

      {/* Main Settings Panel */}
      <div className="w-[220px] bg-surface border border-surface-border shadow-2xl p-4 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-surface-border">
          <div className="flex items-center gap-1.5">
            <Settings size={15} className="text-primary" />
            <h4 className="text-xs font-bold uppercase tracking-wide text-dark">
              Customizer
            </h4>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={resetTheme}
              title="Reset to default"
              className="p-1 text-dark-light hover:text-primary transition-colors"
            >
              <RotateCcw size={13} />
            </button>
            <button
              onClick={() => setOpen(false)}
              title="Close panel"
              className="p-1 text-dark-light hover:text-primary transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* 1. Color Schemes */}
        <div className="mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-dark mb-2.5">
            Color Schemes
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(COLOR_SCHEMES) as ColorSchemeId[]).map((schemeId) => {
              const scheme = COLOR_SCHEMES[schemeId];
              const isActive = colorScheme === schemeId;
              return (
                <button
                  key={schemeId}
                  onClick={() => setColorScheme(schemeId)}
                  title={scheme.name}
                  style={{ backgroundColor: scheme.primary }}
                  className={cn(
                    'h-8 rounded-[3px] flex items-center justify-center transition-transform hover:scale-105 relative focus:outline-none',
                    isActive && 'ring-2 ring-offset-1 ring-dark shadow-sm'
                  )}
                >
                  {isActive && <Check size={14} className="text-white drop-shadow" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Layout Style */}
        <div className="mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-dark mb-2.5">
            Layout Style
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setLayoutStyle('wide')}
              className={cn(
                'py-1.5 px-3 text-xs font-bold uppercase tracking-wider border transition-colors rounded-[2px]',
                layoutStyle === 'wide'
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-surface text-dark border-surface-border hover:border-primary'
              )}
            >
              Wide
            </button>
            <button
              onClick={() => setLayoutStyle('boxed')}
              className={cn(
                'py-1.5 px-3 text-xs font-bold uppercase tracking-wider border transition-colors rounded-[2px]',
                layoutStyle === 'boxed'
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-surface text-dark border-surface-border hover:border-primary'
              )}
            >
              Boxed
            </button>
          </div>
        </div>

        {/* 3. Background Pattern (Active only in Boxed mode) */}
        <div
          className={cn(
            'mb-5 transition-opacity',
            layoutStyle !== 'boxed' && 'opacity-25 pointer-events-none'
          )}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-dark">
              Bg Pattern
            </h3>
            {layoutStyle !== 'boxed' && (
              <span className="text-[9px] text-dark-light italic">(Boxed only)</span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {BG_PATTERNS.map((pattern, idx) => {
              const isSelected = bgType === 'pattern' && bgPattern === pattern;
              return (
                <button
                  key={idx}
                  onClick={() => setBgPattern(pattern)}
                  title={`Pattern ${idx + 1}`}
                  className={cn(
                    'h-7 rounded-[2px] overflow-hidden border transition-all relative focus:outline-none',
                    isSelected
                      ? 'border-dark ring-2 ring-primary ring-offset-1'
                      : 'border-surface-border hover:border-dark'
                  )}
                >
                  <Image
                    src={pattern}
                    alt={`Pattern ${idx + 1}`}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Background Image (Active only in Boxed mode) */}
        <div
          className={cn(
            'mb-2 transition-opacity',
            layoutStyle !== 'boxed' && 'opacity-25 pointer-events-none'
          )}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-dark">
              Bg Image
            </h3>
            {layoutStyle !== 'boxed' && (
              <span className="text-[9px] text-dark-light italic">(Boxed only)</span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {BG_IMAGES.map((img, idx) => {
              const isSelected = bgType === 'image' && bgImage === img;
              return (
                <button
                  key={idx}
                  onClick={() => setBgImage(img)}
                  title={`Background ${idx + 1}`}
                  className={cn(
                    'h-7 rounded-[2px] overflow-hidden border transition-all relative focus:outline-none',
                    isSelected
                      ? 'border-dark ring-2 ring-primary ring-offset-1'
                      : 'border-surface-border hover:border-dark'
                  )}
                >
                  <Image
                    src={img}
                    alt={`Background Image ${idx + 1}`}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

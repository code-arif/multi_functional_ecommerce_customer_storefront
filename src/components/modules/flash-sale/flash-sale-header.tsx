'use client';

import * as React from 'react';
import { Zap, Clock, Flame, Sparkles, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FlashSaleHeaderProps {
  activeSession: string;
  onSelectSession: (session: string) => void;
}

const SESSIONS = [
  { id: '12-00', label: '12:00 PM', status: 'Ended', count: 'Closed' },
  { id: '16-00', label: '04:00 PM', status: 'Active Now', count: '54 Deals', isHot: true },
  { id: '20-00', label: '08:00 PM', status: 'Upcoming', count: 'Starts in 4h' },
  { id: '00-00', label: '12:00 AM', status: 'Tomorrow', count: 'Tomorrow' },
];

export const FlashSaleHeader: React.FC<FlashSaleHeaderProps> = ({
  activeSession,
  onSelectSession,
}) => {
  const [timeLeft, setTimeLeft] = React.useState({
    hours: 3,
    minutes: 42,
    seconds: 18,
  });
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 3, minutes: 59, seconds: 59 };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatDigit = (num: number) => num.toString().padStart(2, '0');

  return (
    <div className="space-y-6">
      {/* High-Impact Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-red-650 via-primary to-orange-600 text-white p-6 sm:p-10 shadow-md">
        {/* Background decorative patterns */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 rounded-full bg-black/15 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Title & Description */}
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-2xs text-[11px] font-black uppercase tracking-wider text-white">
              <Zap size={14} className="fill-amber-300 text-amber-300 animate-bounce" />
              <span>Limited-Time Mega Event</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-white flex items-center gap-3">
              <span>Flash Sale</span>
              <span className="text-amber-300 text-2xl sm:text-3xl font-extrabold italic bg-black/25 px-2.5 py-0.5 rounded-2xs">
                UP TO 60% OFF
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-medium">
              Snatch verified multi-vendor flagships at steep factory-direct markdowns. High-demand deals refresh continuously—once stock hits 100% claimed, normal pricing resumes!
            </p>
          </div>

          {/* Countdown Clock Widget */}
          <div className="bg-black/35 backdrop-blur-md border border-white/20 p-5 rounded-xs shrink-0 self-start lg:self-auto text-center sm:text-left min-w-[280px]">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-white/80 text-xs font-bold uppercase tracking-wider mb-3">
              <Clock size={16} className="text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Current Round Ends In:</span>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-2 text-white">
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white text-dark font-black text-2xl sm:text-3xl flex items-center justify-center shadow-inner rounded-xs">
                  {mounted ? formatDigit(timeLeft.hours) : '03'}
                </div>
                <span className="text-[10px] uppercase font-bold text-white/80 mt-1">Hours</span>
              </div>

              <span className="text-2xl font-black text-amber-300 -mt-4">:</span>

              <div className="flex flex-col items-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white text-dark font-black text-2xl sm:text-3xl flex items-center justify-center shadow-inner rounded-xs">
                  {mounted ? formatDigit(timeLeft.minutes) : '42'}
                </div>
                <span className="text-[10px] uppercase font-bold text-white/80 mt-1">Mins</span>
              </div>

              <span className="text-2xl font-black text-amber-300 -mt-4">:</span>

              <div className="flex flex-col items-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-inner rounded-xs">
                  {mounted ? formatDigit(timeLeft.seconds) : '18'}
                </div>
                <span className="text-[10px] uppercase font-bold text-white/80 mt-1">Secs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Time-Slot Session Navigation (Daraz / Shopee Style) */}
      <div className="bg-surface border border-surface-border shadow-xs overflow-x-auto">
        <div className="flex items-stretch min-w-[580px]">
          {SESSIONS.map((session) => {
            const isSelected = activeSession === session.id;
            return (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={cn(
                  'flex-1 py-3.5 px-4 text-center transition-all border-b-2 flex flex-col items-center justify-center gap-1 cursor-pointer group',
                  isSelected
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-transparent text-dark hover:bg-surface-gray'
                )}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black tracking-tight">{session.label}</span>
                  {session.isHot && (
                    <Flame size={13} className="text-primary fill-primary animate-pulse" />
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'text-[10px] font-bold uppercase px-2 py-0.5 rounded-2xs',
                      session.status === 'Active Now'
                        ? 'bg-primary text-white'
                        : session.status === 'Ended'
                        ? 'bg-surface-gray text-dark-light'
                        : 'bg-amber-100 text-amber-800'
                    )}
                  >
                    {session.status}
                  </span>
                  <span className="text-[10px] text-dark-light">({session.count})</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

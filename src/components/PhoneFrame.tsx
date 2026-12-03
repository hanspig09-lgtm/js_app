import React from 'react';
import { Wifi } from 'lucide-react';

interface PhoneFrameProps {
  children: React.ReactNode;
  bottomNav?: React.ReactNode;
  toastMessage?: string | null;
}

export function PhoneFrame({ children, bottomNav, toastMessage }: PhoneFrameProps) {
  return (
    <div className="min-h-screen w-full bg-[#EAE6DF] flex items-center justify-center sm:py-6 sm:px-4">
      {/* 390px Mobile Smartphone Frame */}
      <div
        className="relative w-full max-w-[390px] h-[100dvh] sm:h-[844px] sm:max-h-[94dvh] bg-[#FFFBF7] sm:rounded-[44px] sm:border-[8px] sm:border-[#242936] sm:shadow-[0_28px_70px_rgba(18,28,54,0.22),0_4px_16px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden"
      >
        {/* Top iOS Status Bar */}
        <div className="shrink-0 h-[40px] px-7 pt-2 flex items-center justify-between bg-[#FFFBF7] select-none z-30">
          <span className="text-[14px] font-bold tracking-tight text-[#111827] tabular-nums">
            9:41
          </span>
          <div className="flex items-center gap-1.5 text-[#111827]">
            {/* Signal bars */}
            <svg width="16" height="11" viewBox="0 0 16 11" fill="none" aria-hidden="true">
              <rect x="0.5" y="7" width="2.5" height="3.5" rx="0.7" fill="currentColor" />
              <rect x="4.5" y="5" width="2.5" height="5.5" rx="0.7" fill="currentColor" />
              <rect x="8.5" y="2.8" width="2.5" height="7.7" rx="0.7" fill="currentColor" />
              <rect x="12.5" y="0.5" width="2.5" height="10" rx="0.7" fill="currentColor" />
            </svg>
            <Wifi className="w-[15px] h-[15px] stroke-[2.3]" />
            {/* Battery */}
            <svg width="24" height="12" viewBox="0 0 24 12" fill="none" aria-hidden="true">
              <rect x="0.75" y="1" width="19.5" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
              <rect x="2.2" y="2.5" width="16.5" height="7" rx="1.4" fill="currentColor" />
              <path d="M21.8 4.2V7.8C22.4 7.5 22.8 6.8 22.8 6C22.8 5.2 22.4 4.5 21.8 4.2Z" fill="currentColor" opacity="0.5" />
            </svg>
          </div>
        </div>

        {/* Toast Notification inside Phone */}
        {toastMessage && (
          <div className="absolute top-[52px] left-4 right-4 z-50 pointer-events-none flex justify-center">
            <div className="bg-[#1E3A8A] text-white text-[12.5px] font-medium px-4 py-2.5 rounded-xl shadow-lg shadow-[#1E3A8A]/25 border border-white/10 text-center leading-snug">
              {toastMessage}
            </div>
          </div>
        )}

        {/* Main Screen Scroll Area */}
        <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden">
          {children}
        </div>

        {/* Optional Bottom Navigation Bar */}
        {bottomNav}

        {/* iOS Home Indicator */}
        <div className="shrink-0 h-[18px] bg-white/95 flex items-center justify-center">
          <div className="w-[126px] h-[4.5px] rounded-full bg-[#3A404D]" />
        </div>
      </div>
    </div>
  );
}

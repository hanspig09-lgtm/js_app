import { Home, MapPin, MessageSquare, Plus, User } from 'lucide-react';
import type { ScreenId } from '../types';

interface BottomNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  unreadChatCount?: number;
}

export function BottomNav({
  currentScreen,
  onNavigate,
  unreadChatCount = 0,
}: BottomNavProps) {
  const isActive = (target: ScreenId) => currentScreen === target;

  return (
    <nav
      aria-label="하단 내비게이션"
      className="shrink-0 relative bg-white border-t border-[#ECE7DF] px-2 pt-1.5 pb-1 grid grid-cols-5 items-end z-30"
    >
      {/* 1. 홈 */}
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="flex flex-col items-center justify-center py-1 min-h-[46px] cursor-pointer group"
      >
        <Home
          className={`w-[21px] h-[21px] transition-colors ${
            isActive('home')
              ? 'text-[#FF8A1E] fill-[#FF8A1E]'
              : 'text-[#6B7280] group-hover:text-[#1E3A8A]'
          }`}
          strokeWidth={isActive('home') ? 2.2 : 1.9}
        />
        <span
          className={`text-[11px] mt-1 tracking-tight ${
            isActive('home')
              ? 'text-[#9A4E0B] font-bold'
              : 'text-[#525866] font-medium'
          }`}
        >
          홈
        </span>
      </button>

      {/* 2. 수령존 */}
      <button
        type="button"
        onClick={() => onNavigate('zones')}
        className="flex flex-col items-center justify-center py-1 min-h-[46px] cursor-pointer group"
      >
        <MapPin
          className={`w-[21px] h-[21px] transition-colors ${
            isActive('zones')
              ? 'text-[#FF8A1E] fill-[#FF8A1E]/20'
              : 'text-[#6B7280] group-hover:text-[#1E3A8A]'
          }`}
          strokeWidth={isActive('zones') ? 2.3 : 1.9}
        />
        <span
          className={`text-[11px] mt-1 tracking-tight ${
            isActive('zones')
              ? 'text-[#9A4E0B] font-bold'
              : 'text-[#525866] font-medium'
          }`}
        >
          수령존
        </span>
      </button>

      {/* 3. 요청하기 (Center elevated + button) */}
      <div className="flex flex-col items-center justify-end relative pb-1">
        <button
          type="button"
          onClick={() => onNavigate('request')}
          aria-label="배달 및 심부름 요청하기"
          className={`-mt-6 w-[48px] h-[48px] rounded-full flex items-center justify-center shadow-[0_6px_16px_rgba(255,107,0,0.35)] border-[3px] border-white transition-transform active:scale-95 cursor-pointer ${
            isActive('request')
              ? 'bg-[#FF6B00]'
              : 'bg-gradient-to-b from-[#FFA336] to-[#FF8119]'
          }`}
        >
          <Plus className="w-[24px] h-[24px] text-white" strokeWidth={2.6} />
        </button>
        <span
          className={`text-[11px] mt-1 tracking-tight ${
            isActive('request')
              ? 'text-[#9A4E0B] font-bold'
              : 'text-[#525866] font-medium'
          }`}
        >
          요청하기
        </span>
      </div>

      {/* 4. 채팅 */}
      <button
        type="button"
        onClick={() => onNavigate('chat')}
        className="relative flex flex-col items-center justify-center py-1 min-h-[46px] cursor-pointer group"
      >
        <div className="relative">
          <MessageSquare
            className={`w-[21px] h-[21px] transition-colors ${
              isActive('chat')
                ? 'text-[#FF8A1E] fill-[#FF8A1E]'
                : 'text-[#6B7280] group-hover:text-[#1E3A8A]'
            }`}
            strokeWidth={isActive('chat') ? 2.2 : 1.9}
          />
          {unreadChatCount > 0 && !isActive('chat') && (
            <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#FF6B00]" />
          )}
        </div>
        <span
          className={`text-[11px] mt-1 tracking-tight ${
            isActive('chat')
              ? 'text-[#9A4E0B] font-bold'
              : 'text-[#525866] font-medium'
          }`}
        >
          채팅
        </span>
      </button>

      {/* 5. 프로필 */}
      <button
        type="button"
        onClick={() => onNavigate('profile')}
        className="flex flex-col items-center justify-center py-1 min-h-[46px] cursor-pointer group"
      >
        <User
          className={`w-[21px] h-[21px] transition-colors ${
            isActive('profile')
              ? 'text-[#FF8A1E] fill-[#FF8A1E]'
              : 'text-[#6B7280] group-hover:text-[#1E3A8A]'
          }`}
          strokeWidth={isActive('profile') ? 2.2 : 1.9}
        />
        <span
          className={`text-[11px] mt-1 tracking-tight ${
            isActive('profile')
              ? 'text-[#9A4E0B] font-bold'
              : 'text-[#525866] font-medium'
          }`}
        >
          프로필
        </span>
      </button>
    </nav>
  );
}

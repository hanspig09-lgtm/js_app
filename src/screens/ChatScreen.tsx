import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  ReceiptText,
  Shield,
} from 'lucide-react';
import { CAMPUS_PICKUP_ZONES } from '../data/mockData';
import type { ChatMessage } from '../types';

interface ChatScreenProps {
  selectedZone: string;
  riderInfo: string;
  messages: ChatMessage[];
  isCompleted: boolean;
  onBack: () => void;
  onChangeZone: (zone: string) => void;
  onSendMessage: (text: string, type?: 'text' | 'photo') => void;
  onCompleteDelivery: () => void;
}

const QUICK_REPLIES = [
  '1층 테이블에 두고 사진 찍어주세요',
  '제가 로비 앞으로 나갈게요',
  '5분 뒤 도착 예정이에요',
];

export function ChatScreen({
  selectedZone,
  riderInfo,
  messages,
  isCompleted,
  onBack,
  onChangeZone,
  onSendMessage,
  onCompleteDelivery,
}: ChatScreenProps) {
  const [inputText, setInputText] = useState('');
  const [showZonePicker, setShowZonePicker] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const normalizedZoneLabel = selectedZone.includes('로비')
    ? selectedZone
    : `${selectedZone} 로비`;

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(trimmed, 'text');
    setInputText('');
    setTimeout(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleQuickReply = (reply: string) => {
    onSendMessage(reply, 'text');
    setTimeout(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSendPhoto = () => {
    onSendMessage(`${normalizedZoneLabel} 현장 확인 사진을 요청했어요.`, 'photo');
    setTimeout(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF7]">
      {/* Top Chat Header */}
      <header className="shrink-0 bg-[#FFFBF7] px-4 pt-2 pb-2.5 space-y-2 border-b border-[#EFE9E0]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-[36px] h-[36px] rounded-full bg-white border border-[#EAE4DB] flex items-center justify-center text-[#1E3A8A] shrink-0 cursor-pointer hover:bg-[#F7F3EC]"
          >
            <ArrowLeft className="w-[17px] h-[17px]" strokeWidth={2.3} />
          </button>

          <div className="w-[38px] h-[38px] rounded-full bg-[#2D4B86] text-white font-extrabold text-[15px] flex items-center justify-center shrink-0">
            김
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="text-[15.5px] font-extrabold text-[#191E28]">
                김인하
              </span>
              {/* Verified Blue Badge */}
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                aria-label="인증된 재학생"
              >
                <path
                  d="M12 2L14.8 4.2L18.4 3.9L19.6 7.3L22.6 9.3L21.5 12.7L22.6 16.1L19.6 18.1L18.4 21.5L14.8 21.2L12 23.4L9.2 21.2L5.6 21.5L4.4 18.1L1.4 16.1L2.5 12.7L1.4 9.3L4.4 7.3L5.6 3.9L9.2 4.2L12 2Z"
                  fill="#2D4B86"
                />
                <path
                  d="M8.5 12.5L10.8 14.8L15.5 9.8"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="text-[11.5px] text-[#5B6372] font-medium truncate tabular-nums">
              {riderInfo}
            </p>
          </div>
        </div>

        {/* Timetable Sync Banner */}
        <div className="bg-[#EFF3F9] border border-[#DFE6F2] rounded-[11px] px-3 py-2 flex items-center gap-2 text-[11.5px] font-bold text-[#1E3A8A] tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#FF8A1E] shrink-0" strokeWidth={2.4} />
          <span>공강 시간표 연동 · 13:00 수업 시작까지 17분 남음</span>
        </div>

        {/* Live Progress Strip */}
        <div className="bg-white border border-[#EFE9E0] rounded-[12px] px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#157F47] shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 fill-[#157F47] text-white" />
            픽업 완료
          </span>

          <div className="flex-1 h-[2px] bg-[#FF9D3B]/60 rounded-full" />

          {isCompleted ? (
            <span className="inline-flex items-center gap-1 text-[#157F47] shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 fill-[#157F47] text-white" />
              수령 및 정산 완료
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#A54F0D] shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#FF8A1E]" />
              캠퍼스 이동 중
            </span>
          )}

          <div className="flex-1 h-[2px] bg-[#E5E0D7] rounded-full" />

          <span className="text-[#3C4250] font-semibold shrink-0">
            {selectedZone.replace(' 로비 수령존', '').replace(' 로비', '')} 12:43
          </span>
        </div>
      </header>

      {/* Scrollable Chat Thread */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-4 py-3 space-y-3">
        {messages.map((msg) => {
          if (msg.type === 'receipt') {
            return (
              <div key={msg.id} className="flex justify-center">
                <div className="inline-flex items-center gap-1.5 bg-white border border-[#EAE4DB] rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-[#3C4250] shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
                  <ReceiptText className="w-3.5 h-3.5 text-[#2D4B86]" />
                  <span>{msg.text}</span>
                </div>
              </div>
            );
          }

          if (msg.sender === 'me') {
            return (
              <div key={msg.id} className="flex items-end justify-end gap-1.5">
                {msg.time && (
                  <span className="text-[10.5px] text-[#7A818F] tabular-nums mb-0.5">
                    {msg.time}
                  </span>
                )}
                <div className="max-w-[78%] bg-[#2D4B86] text-white rounded-[18px] rounded-br-[6px] px-3.5 py-2.5 text-[13px] font-medium leading-[1.48] shadow-xs">
                  {msg.type === 'photo' && (
                    <div className="flex items-center gap-1.5 text-[#FFD29D] text-[11.5px] font-bold mb-1">
                      <Camera className="w-3.5 h-3.5" />
                      <span>수령존 사진 인증 요청</span>
                    </div>
                  )}
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-end gap-2">
              <div className="max-w-[78%] bg-white border border-[#EFE9E0] text-[#1F242D] rounded-[18px] rounded-tl-[6px] px-3.5 py-3 text-[13px] font-medium leading-[1.5] shadow-[0_2px_8px_rgba(30,58,138,0.04)]">
                {msg.text}
              </div>
              {msg.time && (
                <span className="text-[10.5px] text-[#7A818F] tabular-nums mb-0.5">
                  {msg.time}
                </span>
              )}
            </div>
          );
        })}

        {/* Pickup Zone Interactive Status Card */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowZonePicker((prev) => !prev)}
            className="w-full bg-white border border-[#F3DEC4] rounded-[14px] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(255,107,0,0.05)] cursor-pointer hover:bg-[#FFFDFA]"
          >
            <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#191E28]">
              <MapPin className="w-4 h-4 text-[#FF8A1E] shrink-0" strokeWidth={2.3} />
              <span>수령존: {normalizedZoneLabel}</span>
              <span className="inline-flex items-center text-[#3B4252] font-bold">
                (변경
                <ChevronDown className="w-3.5 h-3.5 ml-0.5" />)
              </span>
            </div>
            <span className="text-[12px] font-extrabold text-[#1E3A8A] tabular-nums shrink-0">
              도착 예정: 12:43
            </span>
          </button>

          {showZonePicker && (
            <div className="mt-1.5 bg-white border border-[#EAE4DB] rounded-[14px] p-2.5 shadow-lg flex flex-wrap gap-1.5">
              {CAMPUS_PICKUP_ZONES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => {
                    onChangeZone(z);
                    setShowZonePicker(false);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-bold cursor-pointer ${
                    selectedZone.includes(z)
                      ? 'bg-[#2D4B86] text-white'
                      : 'bg-[#F5F1EB] text-[#353B47] hover:bg-[#EAE3D8]'
                  }`}
                >
                  {z}
                </button>
              ))}
            </div>
          )}
        </div>

        <div ref={scrollEndRef} />
      </div>

      {/* Bottom Chat Controls */}
      <div className="shrink-0 bg-[#FFFBF7] px-3.5 pt-2 pb-2.5 space-y-2 border-t border-[#EFE9E0]">
        {/* Quick Replies */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_REPLIES.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => handleQuickReply(reply)}
              className="px-3 py-1.5 rounded-full bg-white border border-[#E5DFD6] hover:border-[#2D4B86] text-[11.5px] font-bold text-[#272D38] cursor-pointer whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              {reply}
            </button>
          ))}
        </div>

        {/* Escrow Notice */}
        <div className="bg-[#EFF3F9] rounded-[10px] px-3 py-2 flex items-center gap-2 text-[11.5px] font-semibold text-[#2E384B]">
          <Shield className="w-3.5 h-3.5 text-[#2D4B86] fill-[#2D4B86] shrink-0" />
          <span className="truncate">
            수령 사진 확인 및 &apos;수령 완료&apos; 터치 후 정산되니 안심하세요.
          </span>
        </div>

        {/* Input + Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSendPhoto}
            aria-label="사진 인증 요청"
            className="w-[38px] h-[38px] rounded-full bg-[#F2EDE5] hover:bg-[#E7E0D5] flex items-center justify-center text-[#3D4452] shrink-0 cursor-pointer"
          >
            <Camera className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="메시지 입력..."
            className="flex-1 min-w-0 h-[38px] bg-[#F5F1EB] border border-[#EAE3D8] focus:border-[#2D4B86] focus:bg-white rounded-full px-3.5 text-[12.5px] text-[#1F242D] placeholder:text-[#8E95A2] outline-none"
          />

          <button
            type="button"
            onClick={onCompleteDelivery}
            disabled={isCompleted}
            className={`h-[38px] px-2.5 rounded-[10px] text-[12px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-[#157F47] text-white'
                : 'bg-[#2D4B86] hover:bg-[#1E3A8A] text-white'
            }`}
          >
            {isCompleted ? '정산 완료' : '수령 완료'}
          </button>

          <button
            type="button"
            onClick={handleSend}
            className="h-[38px] px-3 rounded-[10px] bg-[#2D4B86] hover:bg-[#1E3A8A] text-white text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            전송
          </button>
        </div>
      </div>
    </div>
  );
}

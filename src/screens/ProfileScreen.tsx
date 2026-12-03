import { useState } from 'react';
import { CheckCircle2, ChevronRight, Settings } from 'lucide-react';
import type { ScreenId } from '../types';

interface ProfileScreenProps {
  userEmail: string;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
  onLogout: () => void;
}

export function ProfileScreen({
  userEmail,
  onNavigate,
  onShowToast,
  onLogout,
}: ProfileScreenProps) {
  const [roleMode, setRoleMode] = useState<'orderer' | 'rider'>('rider');
  const [autoGapAlert, setAutoGapAlert] = useState(true);

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF7]">
      {/* Header */}
      <header className="shrink-0 px-4 pt-2 pb-2.5 flex items-center justify-between bg-[#FFFBF7]">
        <h1 className="text-[19px] font-extrabold text-[#1E3A8A] tracking-tight">
          마이 캠퍼스 프로필
        </h1>
        <button
          type="button"
          onClick={onLogout}
          title="로그아웃 / 인증 화면으로 돌아가기"
          aria-label="설정 및 로그아웃"
          className="w-[36px] h-[36px] rounded-full bg-white border border-[#EAE4DB] flex items-center justify-center text-[#1E3A8A] shadow-xs hover:bg-[#F7F3EC] cursor-pointer"
        >
          <Settings className="w-[18px] h-[18px]" strokeWidth={2} />
        </button>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-4 pt-1 pb-5 space-y-3">
        {/* User Profile Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4">
          <div className="flex items-center gap-3 mb-3.5">
            <div className="w-[52px] h-[52px] rounded-full bg-[#2D4B86] text-white font-extrabold text-[19px] flex items-center justify-center shrink-0">
              이
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[17px] font-extrabold text-[#191E28]">
                  이공전
                </span>
                <span className="bg-[#EFF3F9] text-[#2D4B86] px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap">
                  항공기계공학과 · 23학번
                </span>
              </div>
              <div className="flex items-center gap-1 text-[12px] font-bold text-[#157F47]">
                <CheckCircle2 className="w-3.5 h-3.5 fill-[#157F47] text-white shrink-0" />
                <span className="truncate">
                  인하공전 @itc.ac.kr 웹메일 인증 완료 ({userEmail})
                </span>
              </div>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 bg-[#F4F0EA] p-1 rounded-[12px] gap-1">
            <button
              type="button"
              onClick={() => {
                setRoleMode('orderer');
                onShowToast('주문자 모드로 전환했어요.');
              }}
              className={`py-2 rounded-[9px] text-[12px] font-bold transition-all cursor-pointer ${
                roleMode === 'orderer'
                  ? 'bg-[#2D4B86] text-white shadow-sm'
                  : 'text-[#4F5665] hover:text-[#1E3A8A]'
              }`}
            >
              주문자 모드
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleMode('rider');
                onShowToast('공강 라이더 모드가 활성화되었어요!');
              }}
              className={`py-2 rounded-[9px] text-[12px] font-bold transition-all cursor-pointer ${
                roleMode === 'rider'
                  ? 'bg-[#2D4B86] text-white shadow-sm'
                  : 'text-[#4F5665] hover:text-[#1E3A8A]'
              }`}
            >
              공강 라이더 모드 ON
            </button>
          </div>
        </section>

        {/* Manner GPA Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4">
          <div className="flex items-center justify-between mb-2.5 tabular-nums">
            <span className="text-[14.5px] font-extrabold text-[#191E28]">
              매너학점
            </span>
            <span className="text-[16px] font-extrabold text-[#A54F0D]">
              4.42 / 4.5 (A+)
            </span>
          </div>

          {/* Orange Progress Bar */}
          <div className="w-full h-[9px] rounded-full bg-[#F1ECE4] overflow-hidden mb-3.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF9933] to-[#FF8019]"
              style={{ width: '92%' }}
            />
          </div>

          {/* 3-Column Metrics */}
          <div className="grid grid-cols-3 divide-x divide-[#F2EDE5] text-center pt-1 tabular-nums">
            <div className="px-1">
              <div className="text-[11.5px] text-[#5B6372] font-medium mb-0.5">
                배달 완료
              </div>
              <div className="text-[15.5px] font-extrabold text-[#1E3A8A]">
                38회
              </div>
            </div>
            <div className="px-1">
              <div className="text-[11.5px] text-[#5B6372] font-medium mb-0.5">
                정시 도착률
              </div>
              <div className="text-[15.5px] font-extrabold text-[#157F47]">
                97%
              </div>
            </div>
            <div className="px-1">
              <div className="text-[11.5px] text-[#5B6372] font-medium mb-0.5">
                누적 절약·수익
              </div>
              <div className="text-[15.5px] font-extrabold text-[#A54F0D]">
                54,000원
              </div>
            </div>
          </div>
        </section>

        {/* Peer Trust Badges Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4">
          <h2 className="text-[14.5px] font-extrabold text-[#191E28] mb-3">
            동료 재학생 신뢰 배지
          </h2>
          <div className="flex flex-wrap gap-2 tabular-nums">
            <span className="px-3 py-1.5 rounded-full bg-[#FDF3E7] border border-[#F3D7B3] text-[#A54F0D] text-[12px] font-bold">
              #칼답라이더 (24)
            </span>
            <span className="px-3 py-1.5 rounded-full bg-[#EFF3F9] text-[#2D4B86] text-[12px] font-bold">
              #음식안전포장 (19)
            </span>
            <span className="px-3 py-1.5 rounded-full bg-[#F5F1EB] text-[#353B47] text-[12px] font-bold">
              #시간약속철저 (15)
            </span>
            <span className="px-3 py-1.5 rounded-full bg-[#F5F1EB] text-[#353B47] text-[12px] font-bold">
              #친절한동기 (12)
            </span>
          </div>
        </section>

        {/* Settings & Menu Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] divide-y divide-[#F2EDE5] overflow-hidden">
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[13.5px] font-extrabold text-[#191E28]">
                내 공강 시간 자동 라이더 알림
              </div>
              <div className="text-[11.5px] text-[#5B6372] font-medium mt-0.5 tabular-nums">
                화/목 12:00~13:30 설정됨
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoGapAlert}
              onClick={() => {
                setAutoGapAlert((prev) => !prev);
                onShowToast(
                  !autoGapAlert
                    ? '공강 시간 자동 라이더 알림을 켰어요.'
                    : '공강 시간 알림을 잠시 껐어요.'
                );
              }}
              className={`w-[46px] h-[26px] rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                autoGapAlert ? 'bg-[#FF922E] justify-end' : 'bg-[#D1D5DB] justify-start'
              }`}
            >
              <span className="w-[22px] h-[22px] rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onShowToast('등록된 정산 계좌: 신한은행 (***-***-4821)')
            }
            className="w-full px-4 py-3.5 flex items-center justify-between text-[13.5px] font-bold text-[#222834] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <span>라이더 정산 계좌 관리</span>
            <ChevronRight className="w-4 h-4 text-[#6B7280]" />
          </button>

          <button
            type="button"
            onClick={() =>
              onShowToast('이번 학기 총 38건의 안심결제 영수증이 보관되어 있어요.')
            }
            className="w-full px-4 py-3.5 flex items-center justify-between text-[13.5px] font-bold text-[#222834] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <span>이용 내역 및 영수증</span>
            <ChevronRight className="w-4 h-4 text-[#6B7280]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('zones')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-[13.5px] font-bold text-[#222834] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <span>캠퍼스 수령존 가이드</span>
            <ChevronRight className="w-4 h-4 text-[#6B7280]" />
          </button>
        </section>
      </div>
    </div>
  );
}

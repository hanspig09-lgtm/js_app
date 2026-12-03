import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Coffee,
  Route,
  Zap,
} from 'lucide-react';
import type { DeliveryRequest, FeedFilterCategory } from '../types';

interface HomeFeedScreenProps {
  requests: DeliveryRequest[];
  isLoading: boolean;
  onSelectRequest: (req: DeliveryRequest) => void;
  onShowToast: (msg: string) => void;
}

const FILTER_TABS: FeedFilterCategory[] = [
  '전체',
  '후문 식당 픽업',
  '교내 카페/편의점',
  '같이 배달 N빵',
];

const HUB_LOCATIONS = [
  '인하공전 5호관 앞',
  '도서관 1층 입구',
  '학생회관 CU 앞',
  '캠퍼스 전체',
];

export function HomeFeedScreen({
  requests,
  isLoading,
  onSelectRequest,
  onShowToast,
}: HomeFeedScreenProps) {
  const [activeCategory, setActiveCategory] =
    useState<FeedFilterCategory>('전체');
  const [selectedHub, setSelectedHub] = useState(HUB_LOCATIONS[0]);
  const [showHubMenu, setShowHubMenu] = useState(false);

  const matchesCategory = (itemCategory: string, filter: FeedFilterCategory) => {
    if (filter === '전체') return true;
    if (filter === '후문 식당 픽업') {
      return (
        itemCategory === '후문 식당 픽업' || itemCategory.includes('후문')
      );
    }
    if (filter === '교내 카페/편의점') {
      return (
        itemCategory === '교내 카페/편의점' ||
        itemCategory.includes('교내') ||
        itemCategory.includes('카페') ||
        itemCategory.includes('편의점')
      );
    }
    if (filter === '같이 배달 N빵') {
      return itemCategory === '같이 배달 N빵' || itemCategory.includes('N빵');
    }
    return itemCategory === filter;
  };

  const filteredRequests = requests.filter((req) =>
    matchesCategory(req.category, activeCategory)
  );

  const getCategoryBadgeInfo = (category: string) => {
    if (category.includes('N빵')) {
      return {
        label: '같이 배달 N빵',
        style: 'bg-[#2D4B86] text-white',
      };
    }
    if (category.includes('교내') || category.includes('카페') || category.includes('편의점')) {
      return {
        label: category === '교내 카페/편의점' ? '교내 심부름' : category,
        style: 'bg-[#2D4B86] text-white',
      };
    }
    return {
      label: category === '후문 식당 픽업' ? '후문 픽업' : category,
      style: 'bg-[#FFF5EA] border border-[#F4CFA6] text-[#A54F0D]',
    };
  };

  const formatFeeLabel = (req: DeliveryRequest) => {
    if (req.category.includes('N빵')) {
      return {
        text: `예상 배달비 ${req.delivery_fee_krw.toLocaleString()}원/인`,
        color: 'text-[#A54F0D]',
      };
    }
    return {
      text: `배달팁 ${req.delivery_fee_krw.toLocaleString()}원`,
      color: 'text-[#1F242D]',
    };
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF7]">
      {/* Top Header */}
      <header className="shrink-0 px-4 pt-2 pb-2.5 bg-[#FFFBF7] relative z-20">
        <div className="flex items-center justify-between gap-2 mb-3">
          {/* Campus Zone Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowHubMenu((prev) => !prev)}
              className="flex items-center gap-1 text-[18px] font-extrabold text-[#1E3A8A] tracking-tight cursor-pointer whitespace-nowrap"
            >
              <span>{selectedHub}</span>
              <ChevronDown className="w-4 h-4 text-[#1E3A8A] stroke-[2.5]" />
            </button>
            {showHubMenu && (
              <div className="absolute left-0 top-8 w-44 bg-white rounded-2xl border border-[#ECE5DA] shadow-xl py-1.5 z-40">
                {HUB_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setSelectedHub(loc);
                      setShowHubMenu(false);
                      onShowToast(`${loc} 중심 요청 피드로 전환했어요.`);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                      selectedHub === loc
                        ? 'bg-[#EEF2F8] text-[#1E3A8A]'
                        : 'text-[#3B4252] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Live Rider Badge & Bell */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 bg-[#E9F7EF] text-[#157F47] px-2.5 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap tabular-nums">
              <span className="w-2 h-2 rounded-full bg-[#22B568]" />
              <span>라이더 14명 활동 중</span>
            </div>
            <button
              type="button"
              onClick={() =>
                onShowToast('공강 라이더 알림이 활성화되어 있어요. (5호관 주변 5명 대기)')
              }
              aria-label="알림 보기"
              className="w-[34px] h-[34px] rounded-full bg-white border border-[#EAE4DB] flex items-center justify-center text-[#1E3A8A] shadow-xs hover:bg-[#F7F3EC] cursor-pointer"
            >
              <Bell className="w-[16px] h-[16px]" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveCategory(tab)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2D4B86] text-white shadow-sm'
                    : 'bg-white border border-[#E8E2D9] text-[#2F3542] hover:border-[#2D4B86]/40'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </header>

      {/* Scrollable Feed */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-4 pt-1 pb-5 space-y-3">
        {/* Behavioral Nudge Banner */}
        <div className="bg-white rounded-[18px] border border-[#EFE9E0] shadow-[0_2px_10px_rgba(30,58,138,0.04)] px-3.5 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FFF3E5] flex items-center justify-center shrink-0">
            <Coffee className="w-[18px] h-[18px] text-[#E8831A]" strokeWidth={2.2} />
          </div>
          <p className="text-[12.5px] leading-[1.42] text-[#2D333F] font-medium">
            전체 심부름의 <span className="font-extrabold text-[#1E3A8A]">64%</span>가 아메리카노 1잔·편의점 간식 같은 가벼운 1인 요청이에요
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3 pt-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-[20px] border border-[#EFE9E0] p-4 animate-pulse space-y-3"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-24 bg-[#EFEAE2] rounded-full" />
                  <div className="h-5 w-28 bg-[#EFEAE2] rounded-full" />
                </div>
                <div className="h-5 w-3/4 bg-[#EFEAE2] rounded-lg" />
                <div className="h-4 w-1/2 bg-[#F5F1EA] rounded-lg" />
              </div>
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="bg-white rounded-[20px] border border-[#EFE9E0] p-7 text-center space-y-2">
            <p className="text-[14px] font-bold text-[#1E3A8A]">
              선택한 카테고리에 등록된 요청이 아직 없어요
            </p>
            <p className="text-[12px] text-[#6B7280]">
              하단 중앙 + 버튼으로 첫 심부름을 요청해 보세요!
            </p>
          </div>
        ) : (
          filteredRequests.map((req) => {
            const badge = getCategoryBadgeInfo(req.category);
            const fee = formatFeeLabel(req);
            const isUrgentRed =
              req.urgency_badge?.includes('마감') ||
              req.urgency_badge?.includes('남음');
            const isVerifiedInfo =
              !req.urgency_badge && req.requester_info;

            return (
              <button
                key={req.id}
                type="button"
                onClick={() => onSelectRequest(req)}
                className="w-full text-left bg-white hover:bg-[#FFFDFA] active:scale-[0.99] rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4 transition-all cursor-pointer block"
              >
                {/* Top Badges Row */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${badge.style}`}
                  >
                    {badge.label}
                  </span>

                  {req.urgency_badge ? (
                    isUrgentRed ? (
                      <span className="inline-flex items-center gap-1 bg-[#FDECEC] text-[#C64545] px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap tabular-nums">
                        <Zap className="w-3 h-3 fill-[#C64545]" />
                        {req.urgency_badge}
                      </span>
                    ) : (
                      <span className="text-[11.5px] font-bold text-[#2D4B86] whitespace-nowrap">
                        {req.urgency_badge}
                      </span>
                    )
                  ) : isVerifiedInfo ? (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#157F47] whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5 fill-[#157F47] text-white" />
                      {req.requester_info.split('·')[0].trim()}
                    </span>
                  ) : null}
                </div>

                {/* Title */}
                <h2 className="text-[15.5px] font-extrabold text-[#191E28] tracking-tight leading-snug mb-1.5">
                  {req.title}
                </h2>

                {/* Route line */}
                <div className="flex items-center gap-1.5 text-[12.5px] text-[#5B6372] font-medium mb-3">
                  <Route className="w-3.5 h-3.5 text-[#2D4B86] shrink-0" />
                  <span className="truncate">
                    {req.pickup_place} → {req.campus_zone}
                  </span>
                </div>

                {/* Divider & Footer */}
                <div className="pt-2.5 border-t border-[#F2EDE5] flex items-center justify-between gap-2 tabular-nums">
                  <span className={`text-[13.5px] font-extrabold ${fee.color}`}>
                    {fee.text}
                  </span>
                  <span className="text-[12px] font-medium text-[#646C7A] whitespace-nowrap">
                    {req.eta_text}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

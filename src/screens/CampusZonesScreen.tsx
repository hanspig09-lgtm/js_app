import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { CAMPUS_ZONE_CARDS, MAP_GRID_BUILDINGS } from '../data/mockData';

interface CampusZonesScreenProps {
  onSelectZoneForRequest: (zoneName: string) => void;
}

type ZoneFilter = '전체' | '1~5호관' | '7호관·도서관' | '야외·정문/후문';

const ZONE_TABS: ZoneFilter[] = [
  '전체',
  '1~5호관',
  '7호관·도서관',
  '야외·정문/후문',
];

export function CampusZonesScreen({
  onSelectZoneForRequest,
}: CampusZonesScreenProps) {
  const [activeFilter, setActiveFilter] = useState<ZoneFilter>('전체');
  const [selectedBuilding, setSelectedBuilding] = useState<string>('5호관');

  const visibleZoneCards = CAMPUS_ZONE_CARDS.filter((zone) => {
    if (activeFilter === '전체') {
      // Show top 3 primary zones first by default just like screenshot, or all matching selected building
      if (selectedBuilding === '5호관') {
        return ['zone-5', 'zone-lib', 'zone-student'].includes(zone.id);
      }
      return (
        zone.shortName === selectedBuilding ||
        ['zone-5', 'zone-lib', 'zone-student'].includes(zone.id)
      );
    }
    return zone.group === activeFilter;
  });

  const handleBuildingClick = (buildingId: string) => {
    setSelectedBuilding(buildingId);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF7]">
      {/* Top Header */}
      <header className="shrink-0 px-4 pt-2 pb-2.5 bg-[#FFFBF7]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h1 className="text-[19px] font-extrabold text-[#1E3A8A] tracking-tight">
            캠퍼스 수령존
          </h1>
          <div className="inline-flex items-center gap-1.5 bg-[#E9F7EF] text-[#157F47] px-2.5 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-[#22B568]" />
            <span>5호관 중심 운영 중</span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {ZONE_TABS.map((tab) => {
            const active = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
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

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-4 pt-1 pb-5 space-y-3">
        {/* Interactive Campus Map Grid Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[14px] font-extrabold text-[#191E28]">
              인하공전 캠퍼스 수령존 지도
            </h2>
            <span className="text-[12px] font-extrabold text-[#A54F0D] tabular-nums">
              10개 구역 운영
            </span>
          </div>

          <div className="bg-[#F6F2EC] rounded-[14px] p-3 grid grid-cols-3 gap-2">
            {MAP_GRID_BUILDINGS.map((b) => {
              const isSelected = selectedBuilding === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleBuildingClick(b.id)}
                  className={`h-[44px] rounded-[10px] text-[12px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer px-1.5 ${
                    isSelected
                      ? 'bg-[#2D4B86] text-white shadow-sm'
                      : b.tint === 'softBlue'
                      ? 'bg-[#EFF3F9] text-[#1E3A8A] border border-[#DFE7F3] hover:border-[#2D4B86]'
                      : 'bg-white text-[#2A303D] border border-[#EAE4DB] hover:border-[#2D4B86]'
                  }`}
                >
                  {isSelected && (
                    <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
                  )}
                  <span className="truncate">{b.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Pickup Zone Cards */}
        {visibleZoneCards.map((zone) => {
          const isHighlighted = zone.shortName === selectedBuilding;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZoneForRequest(zone.shortName)}
              className={`w-full text-left bg-white hover:bg-[#FFFDFA] rounded-[20px] border shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4 transition-all cursor-pointer block ${
                isHighlighted
                  ? 'border-[#2D4B86]/45 ring-1 ring-[#2D4B86]/15'
                  : 'border-[#EFE9E0]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                    zone.badgeVariant === 'navy'
                      ? 'bg-[#2D4B86] text-white'
                      : 'bg-[#FFF5EA] border border-[#F4CFA6] text-[#A54F0D]'
                  }`}
                >
                  {zone.badgeText}
                </span>
                <span className="text-[12px] font-extrabold text-[#157F47] tabular-nums whitespace-nowrap">
                  대기 라이더 {zone.waitingRiders}명
                </span>
              </div>

              <h3 className="text-[15.5px] font-extrabold text-[#191E28] tracking-tight mb-1">
                {zone.fullTitle}
              </h3>
              <p className="text-[12px] text-[#5B6372] font-medium tabular-nums">
                {zone.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

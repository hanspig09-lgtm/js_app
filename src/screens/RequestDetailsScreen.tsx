import { useState } from 'react';
import { ArrowLeft, Clock, Share2, Shield } from 'lucide-react';
import { CAMPUS_PICKUP_ZONES } from '../data/mockData';
import type { DeliveryRequest } from '../types';

interface RequestDetailsScreenProps {
  request: DeliveryRequest;
  onBack: () => void;
  onConfirmMatch: (zone: string, photoProof: boolean) => void;
  onShowToast: (msg: string) => void;
}

export function RequestDetailsScreen({
  request,
  onBack,
  onConfirmMatch,
  onShowToast,
}: RequestDetailsScreenProps) {
  const resolveInitialZone = (rawZone: string) => {
    const matched = CAMPUS_PICKUP_ZONES.find(
      (z) => rawZone.includes(z) || z.includes(rawZone)
    );
    return matched || '5호관';
  };

  const [selectedZone, setSelectedZone] = useState<string>(() =>
    resolveInitialZone(request.campus_zone)
  );
  const [photoVerification, setPhotoVerification] = useState(true);

  const isNbbang = request.category.includes('N빵');
  const itemPrice = isNbbang ? 9500 : 6500;
  const baseDeliveryFee = isNbbang ? 3500 : request.delivery_fee_krw;
  const discount = isNbbang ? 2000 : 0;
  const totalAmount = itemPrice + baseDeliveryFee - discount;

  const etaChip = request.eta_text.includes('예정')
    ? request.eta_text.replace('도착 예정 ', '') + ' 예정'
    : request.eta_text;

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF7]">
      {/* Top Bar */}
      <header className="shrink-0 px-4 pt-2 pb-2.5 flex items-center justify-between bg-[#FFFBF7]">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-[38px] h-[38px] rounded-full bg-white border border-[#EAE4DB] flex items-center justify-center text-[#1E3A8A] shadow-xs hover:bg-[#F7F3EC] cursor-pointer"
        >
          <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={2.2} />
        </button>

        <h1 className="text-[16px] font-extrabold text-[#1E3A8A] tracking-tight">
          요청 상세 및 수령존 매칭
        </h1>

        <button
          type="button"
          onClick={() =>
            onShowToast('요청 링크가 클립보드에 복사되었습니다!')
          }
          aria-label="공유하기"
          className="w-[38px] h-[38px] rounded-full bg-white border border-[#EAE4DB] flex items-center justify-center text-[#1E3A8A] shadow-xs hover:bg-[#F7F3EC] cursor-pointer"
        >
          <Share2 className="w-[16px] h-[16px]" strokeWidth={2.1} />
        </button>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-4 pt-1 pb-4 space-y-3">
        {/* Urgency Social Proof Strip */}
        <div className="bg-[#FDF4EA] border border-[#F4DFC7] rounded-[13px] px-3.5 py-2.5 flex items-center gap-2 text-[12px] font-semibold text-[#2C323E] tabular-nums">
          <Clock className="w-4 h-4 text-[#FF8A1E] shrink-0" strokeWidth={2.3} />
          <p>
            현재 이 요청을 확인 중인 라이더{' '}
            <span className="text-[#A54F0D] font-extrabold">3명</span> · 출발까지{' '}
            <span className="text-[#B83B3B] font-extrabold">6분 남음</span>
          </p>
        </div>

        {/* Store / Order Info Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[12px] font-extrabold text-[#A54F0D]">
              주문 매장
            </span>
            <span className="bg-[#FDF4EA] text-[#A54F0D] px-2.5 py-0.5 rounded-full text-[11.5px] font-bold tabular-nums">
              {etaChip}
            </span>
          </div>

          <h2 className="text-[17px] font-extrabold text-[#191E28] tracking-tight mb-1">
            {request.pickup_place} · {request.title}
          </h2>
          <p className="text-[13px] text-[#454D5C] font-medium mb-3">
            {request.memo || `${request.category} 요청 참여`}
          </p>

          <div className="pt-3 border-t border-[#F2EDE5]">
            <div className="inline-flex items-center gap-1.5 bg-[#EFF3F9] text-[#2D4B86] px-2.5 py-1.5 rounded-[8px] text-[12px] font-bold">
              <Shield className="w-3.5 h-3.5 fill-[#2D4B86] text-[#2D4B86]" />
              <span>{request.requester_info}</span>
            </div>
          </div>
        </section>

        {/* Pickup Zone Matching Selector Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4">
          <h3 className="text-[14.5px] font-extrabold text-[#191E28] mb-3">
            어디서 받으실래요? (캠퍼스 수령존)
          </h3>

          <div className="flex flex-wrap gap-2 mb-3.5">
            {CAMPUS_PICKUP_ZONES.map((zone) => {
              const active = selectedZone === zone;
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setSelectedZone(zone)}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2D4B86] text-white shadow-sm'
                      : 'bg-white border border-[#E5DFD6] text-[#2E3440] hover:border-[#2D4B86]/50'
                  }`}
                >
                  {zone}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#F2EDE5] flex items-center justify-between gap-3">
            <span className="text-[13px] font-bold text-[#222834]">
              비대면 수령존 사진 인증 요청하기
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={photoVerification}
              onClick={() => setPhotoVerification((prev) => !prev)}
              className={`w-[46px] h-[26px] rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                photoVerification ? 'bg-[#FF922E] justify-end' : 'bg-[#D1D5DB] justify-start'
              }`}
            >
              <span className="w-[22px] h-[22px] rounded-full bg-white shadow-sm block" />
            </button>
          </div>
        </section>

        {/* Payment Breakdown Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4 space-y-2.5 tabular-nums">
          <div className="flex items-center justify-between text-[13.5px]">
            <span className="text-[#5B6372] font-medium">상품 금액</span>
            <span className="font-semibold text-[#1F242D]">
              {itemPrice.toLocaleString()}원
            </span>
          </div>
          <div className="flex items-center justify-between text-[13.5px]">
            <span className="text-[#5B6372] font-medium">
              {isNbbang ? '기본 배달비' : '캠퍼스 배달팁'}
            </span>
            <span className="font-semibold text-[#1F242D]">
              {baseDeliveryFee.toLocaleString()}원
            </span>
          </div>
          {discount > 0 && (
            <div className="flex items-center justify-between text-[13.5px]">
              <span className="text-[#A54F0D] font-semibold">
                N빵 공동배달 할인
              </span>
              <span className="font-bold text-[#A54F0D]">
                -{discount.toLocaleString()}원
              </span>
            </div>
          )}

          <div className="pt-2.5 border-t border-[#F2EDE5] flex items-center justify-between">
            <span className="text-[15px] font-extrabold text-[#191E28]">
              최종 결제금액
            </span>
            <span className="text-[19px] font-extrabold text-[#1E3A8A]">
              {totalAmount.toLocaleString()}원
            </span>
          </div>
        </section>

        {/* Escrow Guarantee Banner */}
        <div className="bg-[#EFF3F9] border border-[#E1E8F3] rounded-[14px] px-3.5 py-3 flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-[#2D4B86] shrink-0 mt-0.5 fill-[#2D4B86]" />
          <p className="text-[12px] leading-[1.45] text-[#2E384B] font-medium">
            수령 완료 버튼을 누르기 전까지 결제금이 안전 보호되며, 미배달·노쇼 시 100% 즉시 환불됩니다.
          </p>
        </div>
      </div>

      {/* Bottom Sticky Payment CTA */}
      <div className="shrink-0 bg-white border-t border-[#EFE9E0] px-4 py-3">
        <button
          type="button"
          onClick={() => onConfirmMatch(selectedZone, photoVerification)}
          className="w-full h-[50px] rounded-[16px] bg-[#2D4B86] hover:bg-[#1E3A8A] active:scale-[0.99] text-white font-bold text-[15px] shadow-[0_6px_16px_rgba(30,58,138,0.2)] transition-all cursor-pointer tabular-nums"
        >
          {totalAmount.toLocaleString()}원 안심결제 및 매칭 확정하기
        </button>
      </div>
    </div>
  );
}

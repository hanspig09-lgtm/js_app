import { useState } from 'react';
import { Coffee, Lightbulb, Store, Utensils } from 'lucide-react';
import { CAMPUS_PICKUP_ZONES } from '../data/mockData';
import type { NewDeliveryRequestPayload } from '../lib/supabase';

interface RequestCreateScreenProps {
  userEmail: string;
  onSubmitRequest: (payload: NewDeliveryRequestPayload) => Promise<void>;
  onShowToast: (msg: string) => void;
}

type CreateCategory = '후문 식당 픽업' | '교내 카페/편의점' | '같이 배달 N빵';

const CATEGORIES: CreateCategory[] = [
  '후문 식당 픽업',
  '교내 카페/편의점',
  '같이 배달 N빵',
];

const TIP_OPTIONS = [1000, 1500, 2000, 3000];

export function RequestCreateScreen({
  userEmail,
  onSubmitRequest,
  onShowToast,
}: RequestCreateScreenProps) {
  const [category, setCategory] =
    useState<CreateCategory>('교내 카페/편의점');
  const [pickupPlace, setPickupPlace] = useState('인하대 후문 메가커피');
  const [campusZone, setCampusZone] = useState('5호관');
  const [desiredTime, setDesiredTime] = useState<'지금 바로' | '다음 공강 13:00'>(
    '다음 공강 13:00'
  );
  const [memo, setMemo] = useState(
    '아이스 아메리카노 1잔, 얼음 적게 부탁드려요!'
  );
  const [deliveryFee, setDeliveryFee] = useState(1500);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const applyPreset = (preset: 'coffee' | 'cu' | 'meal') => {
    if (preset === 'coffee') {
      setCategory('교내 카페/편의점');
      setPickupPlace('인하대 후문 메가커피');
      setMemo('아이스 아메리카노 1잔, 얼음 적게 부탁드려요!');
      setDeliveryFee(1500);
    } else if (preset === 'cu') {
      setCategory('교내 카페/편의점');
      setPickupPlace('학생회관 CU');
      setMemo('참치마요 삼각김밥 1개 + 바나나우유 1개 부탁드려요!');
      setDeliveryFee(1500);
    } else {
      setCategory('후문 식당 픽업');
      setPickupPlace('인하대 후문 한솥도시락');
      setMemo('치킨마요 덮밥 1개 포장 픽업 부탁드립니다!');
      setDeliveryFee(2000);
    }
    onShowToast('자주 쓰는 요청 프리셋을 채웠어요.');
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        'inharider_request_draft',
        JSON.stringify({ category, pickupPlace, campusZone, desiredTime, memo, deliveryFee })
      );
    } catch {
      // ignore storage quota errors
    }
    onShowToast('요청 내용이 임시저장되었습니다.');
  };

  const handleSubmit = async () => {
    const cleanPickup = pickupPlace.trim();
    const cleanMemo = memo.trim();
    if (!cleanPickup) {
      onShowToast('픽업 위치를 입력해 주세요.');
      return;
    }

    const shortTitle =
      cleanMemo.length > 0
        ? `${cleanPickup} ${cleanMemo.split(',')[0].slice(0, 22)}`
        : `${cleanPickup} ${category}`;

    const studentIdHint = userEmail.split('@')[0]?.slice(0, 4) || '24';
    const yearSuffix = studentIdHint.length === 4 ? studentIdHint.slice(2) : '24';

    const payload: NewDeliveryRequestPayload = {
      title: shortTitle,
      category,
      pickup_place: cleanPickup,
      campus_zone: campusZone === '5호관' ? '5호관 로비 수령존' : campusZone,
      delivery_fee_krw: deliveryFee,
      eta_text:
        desiredTime === '지금 바로' ? '12분 내 도착' : '도착 예정 13:00',
      requester_info: `항공기계공학과 ${yearSuffix}학번 · 매너학점 4.42★`,
      urgency_badge:
        category === '같이 배달 N빵'
          ? '마감 10분 전 · 1/3명'
          : desiredTime === '지금 바로'
          ? '빠른 매칭 요청'
          : '공강 라이더 대기 중',
      memo: cleanMemo || null,
    };

    setIsSubmitting(true);
    try {
      await onSubmitRequest(payload);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sliderPercentage = ((deliveryFee - 500) / (5000 - 500)) * 100;

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF7]">
      {/* Top Header */}
      <header className="shrink-0 px-4 pt-2 pb-2 flex items-center justify-between bg-[#FFFBF7]">
        <h1 className="text-[18px] font-extrabold text-[#1E3A8A] tracking-tight">
          배달·심부름 요청하기
        </h1>
        <button
          type="button"
          onClick={handleSaveDraft}
          className="px-3 py-1.5 rounded-full bg-white border border-[#E6E0D6] text-[12px] font-bold text-[#4B5262] hover:bg-[#F7F3EC] cursor-pointer"
        >
          임시저장
        </button>
      </header>

      {/* Scrollable Form */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-4 pt-1 pb-4 space-y-3">
        {/* Quick Presets */}
        <div>
          <p className="text-[12.5px] font-medium text-[#525866] mb-2">
            가벼운 1인 심부름도 편하게 올려보세요
          </p>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => applyPreset('coffee')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAE3D8] text-[12px] font-bold text-[#262B36] hover:border-[#FF8A1E] cursor-pointer whitespace-nowrap shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
            >
              <Coffee className="w-3.5 h-3.5 text-[#E8831A]" />
              <span>후문 메가커피 1잔</span>
            </button>
            <button
              type="button"
              onClick={() => applyPreset('cu')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAE3D8] text-[12px] font-bold text-[#262B36] hover:border-[#2D4B86] cursor-pointer whitespace-nowrap shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
            >
              <Store className="w-3.5 h-3.5 text-[#2D4B86]" />
              <span>편의점 간식</span>
            </button>
            <button
              type="button"
              onClick={() => applyPreset('meal')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAE3D8] text-[12px] font-bold text-[#262B36] hover:border-[#FF8A1E] cursor-pointer whitespace-nowrap shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
            >
              <Utensils className="w-3.5 h-3.5 text-[#D97706]" />
              <span>후문 혼밥 픽업</span>
            </button>
          </div>
        </div>

        {/* Main Form Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4 space-y-3.5">
          {/* Category Segmented Tabs */}
          <div className="grid grid-cols-3 bg-[#F4F0EA] p-1 rounded-[12px] gap-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-1 rounded-[9px] text-[11.5px] font-bold transition-all cursor-pointer whitespace-nowrap truncate ${
                    active
                      ? 'bg-[#2D4B86] text-white shadow-sm'
                      : 'text-[#4F5665] hover:text-[#1E3A8A]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Pickup Place */}
          <div>
            <label
              htmlFor="pickup-place-input"
              className="block text-[12.5px] font-bold text-[#222834] mb-1.5"
            >
              픽업 위치
            </label>
            <div className="flex items-center gap-2 bg-[#F6F2EC] border border-[#EAE3D8] focus-within:border-[#2D4B86] focus-within:bg-white rounded-[12px] px-3.5 py-2.5 transition-colors">
              <Store className="w-4 h-4 text-[#2D4B86] shrink-0" />
              <input
                id="pickup-place-input"
                type="text"
                value={pickupPlace}
                onChange={(e) => setPickupPlace(e.target.value)}
                placeholder="예: 인하대 후문 메가커피"
                className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium text-[#1F242D] outline-none"
              />
            </div>
          </div>

          {/* Campus Zone Pills */}
          <div>
            <div className="text-[12.5px] font-bold text-[#222834] mb-2">
              캠퍼스 수령 구역
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAMPUS_PICKUP_ZONES.map((zone) => {
                const active = campusZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setCampusZone(zone)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#2D4B86] text-white shadow-xs'
                        : 'bg-white border border-[#E5DFD6] text-[#2F3542] hover:border-[#2D4B86]/40'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desired Time */}
          <div>
            <div className="text-[12.5px] font-bold text-[#222834] mb-2">
              희망 수령 시각
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['지금 바로', '다음 공강 13:00'] as const).map((slot) => {
                const active = desiredTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setDesiredTime(slot)}
                    className={`py-2.5 px-3 rounded-[11px] text-[12.5px] font-bold transition-all cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#EFF3FA] border border-[#2D4B86] text-[#1E3A8A]'
                        : 'bg-[#F6F2EC] border border-transparent text-[#4F5665]'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Request Detail Memo */}
          <div>
            <label
              htmlFor="request-memo-input"
              className="block text-[12.5px] font-bold text-[#222834] mb-1.5"
            >
              요청 상세 메모
            </label>
            <textarea
              id="request-memo-input"
              rows={2}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="메뉴, 옵션, 수령 상세 위치를 적어주세요"
              className="w-full bg-[#F6F2EC] border border-[#EAE3D8] focus:border-[#2D4B86] focus:bg-white rounded-[12px] px-3.5 py-2.5 text-[13px] font-medium text-[#1F242D] outline-none resize-none transition-colors"
            />
          </div>
        </section>

        {/* Delivery Tip Card */}
        <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_3px_12px_rgba(30,58,138,0.04)] p-4 space-y-3">
          <div className="bg-[#EFF3F9] border border-[#E1E8F3] rounded-[11px] px-3 py-2.5 flex items-center gap-2 text-[11.5px] font-bold text-[#1E3A8A] tabular-nums">
            <Lightbulb className="w-4 h-4 text-[#2D4B86] shrink-0 fill-[#2D4B86]" />
            <span>
              후문 → {campusZone} 평균 성사 배달팁 1,500원 (평균 9분 내 매칭)
            </span>
          </div>

          {/* 4 Tip Preset Buttons */}
          <div className="grid grid-cols-4 gap-1.5 tabular-nums">
            {TIP_OPTIONS.map((amt) => {
              const active = deliveryFee === amt;
              const label =
                amt === 1500
                  ? '1,500원·추천'
                  : `${amt.toLocaleString()}원`;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setDeliveryFee(amt)}
                  className={`py-2 px-1 rounded-[10px] text-[11.5px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2D4B86] text-white shadow-xs'
                      : 'bg-[#F5F1EB] text-[#353B47] hover:bg-[#ECE6DC]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Slider */}
          <div className="pt-1">
            <input
              type="range"
              min={500}
              max={5000}
              step={500}
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(Number(e.target.value))}
              aria-label="배달팁 금액 슬라이더"
              style={{
                background: `linear-gradient(to right, #FF922E 0%, #FF922E ${sliderPercentage}%, #EDE7DD ${sliderPercentage}%, #EDE7DD 100%)`,
              }}
              className="w-full inha-slider cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11.5px] mt-1.5 tabular-nums">
              <span className="text-[#787F8C] font-medium">500원</span>
              <span className="text-[#A54F0D] font-extrabold">
                {deliveryFee.toLocaleString()}원
              </span>
              <span className="text-[#787F8C] font-medium">5,000원</span>
            </div>
          </div>
        </section>

        {/* Submit CTA */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full h-[50px] rounded-[16px] bg-[#2D4B86] hover:bg-[#1E3A8A] active:scale-[0.99] disabled:opacity-60 text-white font-bold text-[15px] shadow-[0_6px_16px_rgba(30,58,138,0.2)] transition-all cursor-pointer tabular-nums"
        >
          {isSubmitting
            ? '요청 등록 중...'
            : `${deliveryFee.toLocaleString()}원 팁으로 재학생 라이더 찾기`}
        </button>
      </div>
    </div>
  );
}

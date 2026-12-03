export type ScreenId =
  | 'onboarding'
  | 'home'
  | 'details'
  | 'request'
  | 'chat'
  | 'profile'
  | 'zones';

export type FeedFilterCategory =
  | '전체'
  | '후문 식당 픽업'
  | '교내 카페/편의점'
  | '같이 배달 N빵';

export interface DeliveryRequest {
  id: string;
  title: string;
  category: string;
  pickup_place: string;
  campus_zone: string;
  delivery_fee_krw: number;
  eta_text: string;
  requester_info: string;
  urgency_badge: string | null;
  memo: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  sender: 'rider' | 'me' | 'system';
  text: string;
  time?: string;
  type?: 'receipt' | 'text' | 'zone_card' | 'photo';
  photoLabel?: string;
}

export interface PickupZoneInfo {
  id: string;
  name: string;
  shortName: string;
  group: '1~5호관' | '7호관·도서관' | '야외·정문/후문';
  badgeText: string;
  badgeVariant: 'navy' | 'orange';
  waitingRiders: number;
  fullTitle: string;
  description: string;
  isMain?: boolean;
}

export interface UserSession {
  email: string;
  name: string;
  department: string;
  studentYear: string;
  isDemoUser: boolean;
}

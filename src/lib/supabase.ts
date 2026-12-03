import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DeliveryRequest } from '../types';

const SUPABASE_URL = 'https://inqhcfkuwnkhnvdijnpj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kRpT9D5gc2wEsJYFutq8Hw_9pANDTRM';

const isPlaceholderConfig =
  !SUPABASE_URL ||
  !SUPABASE_ANON_KEY ||
  SUPABASE_URL.includes('YOUR_SUPABASE_URL') ||
  SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY') ||
  !SUPABASE_URL.startsWith('http');

let supabaseInstance: SupabaseClient | null = null;

if (!isPlaceholderConfig) {
  try {
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch {
    supabaseInstance = null;
  }
}

export const supabase = supabaseInstance;
export const isSupabaseConfigured = Boolean(supabaseInstance);

export function normalizeCampusEmail(rawInput: string): string {
  const trimmed = rawInput.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.endsWith('@itc.ac.kr')) {
    return trimmed;
  }
  const localPart = trimmed.split('@')[0];
  return `${localPart}@itc.ac.kr`;
}

export function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('over_email_send_rate_limit') ||
    lower.includes('security purposes') ||
    lower.includes('429')
  ) {
    return '인증번호 발송 요청이 너무 많습니다. 잠시(약 1분) 후 다시 시도해 주세요.';
  }
  if (
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('fetch')
  ) {
    return '네트워크 연결이 원활하지 않습니다. 와이파이 또는 데이터 연결을 확인해 주세요.';
  }
  if (
    lower.includes('expired') ||
    lower.includes('invalid') ||
    lower.includes('otp') ||
    lower.includes('token')
  ) {
    return '인증번호가 올바르지 않거나 만료되었습니다. 6자리 숫자를 다시 확인해 주세요.';
  }
  if (lower.includes('signup') || lower.includes('disabled')) {
    return '현재 이메일 인증 설정을 확인 중입니다. 우측 상단 건너뛰기로 바로 체험하실 수 있어요.';
  }
  return `인증 처리 중 오류가 발생했습니다. (${message})`;
}

export type NewDeliveryRequestPayload = Omit<DeliveryRequest, 'id' | 'created_at'>;

export async function fetchDeliveryRequests(): Promise<{
  data: DeliveryRequest[] | null;
  error: string | null;
}> {
  if (!supabase) {
    return { data: null, error: 'mock_mode' };
  }
  try {
    const { data, error } = await supabase
      .from('delivery_requests')
      .select(
        'id, title, category, pickup_place, campus_zone, delivery_fee_krw, eta_text, requester_info, urgency_badge, memo, created_at'
      )
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: (data as DeliveryRequest[]) || [], error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'network_error',
    };
  }
}

export async function insertDeliveryRequest(
  payload: NewDeliveryRequestPayload
): Promise<{
  data: DeliveryRequest | null;
  error: string | null;
}> {
  if (!supabase) {
    return { data: null, error: 'mock_mode' };
  }
  try {
    const { data, error } = await supabase
      .from('delivery_requests')
      .insert([
        {
          title: payload.title,
          category: payload.category,
          pickup_place: payload.pickup_place,
          campus_zone: payload.campus_zone,
          delivery_fee_krw: payload.delivery_fee_krw,
          eta_text: payload.eta_text,
          requester_info: payload.requester_info,
          urgency_badge: payload.urgency_badge,
          memo: payload.memo,
        },
      ])
      .select(
        'id, title, category, pickup_place, campus_zone, delivery_fee_krw, eta_text, requester_info, urgency_badge, memo, created_at'
      )
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as DeliveryRequest, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'network_error',
    };
  }
}

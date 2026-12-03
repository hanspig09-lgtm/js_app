import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Camera,
  GraduationCap,
  Lock,
  MapPin,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  isSupabaseConfigured,
  normalizeCampusEmail,
  supabase,
  translateAuthError,
} from '../lib/supabase';

interface OnboardingScreenProps {
  onAuthenticated: (email: string, isDemo?: boolean) => void;
  onShowToast: (msg: string) => void;
}

export function OnboardingScreen({
  onAuthenticated,
  onShowToast,
}: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'email' | 'ocr'>('email');
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSentEmail, setOtpSentEmail] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(178); // 02:58
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!otpSentEmail || countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpSentEmail, countdown]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSendOtp = async () => {
    const targetEmail = normalizeCampusEmail(emailInput);
    if (!targetEmail || targetEmail === '@itc.ac.kr') {
      setFeedback({
        type: 'error',
        text: '학번 또는 인하공전 웹메일(@itc.ac.kr)을 먼저 입력해 주세요.',
      });
      return;
    }

    setEmailInput(targetEmail);
    setFeedback(null);
    setIsSendingOtp(true);

    if (!isSupabaseConfigured || !supabase) {
      setOtpSentEmail(targetEmail);
      setCountdown(178);
      setIsSendingOtp(false);
      setFeedback({
        type: 'success',
        text: `${targetEmail}로 인증번호가 발송되었습니다. (데모 모드: 6자리 숫자 입력 후 시작 가능)`,
      });
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: targetEmail,
      });

      if (error) {
        setFeedback({
          type: 'error',
          text: translateAuthError(error.message),
        });
      } else {
        setOtpSentEmail(targetEmail);
        setCountdown(178);
        setFeedback({
          type: 'success',
          text: `${targetEmail} 메일함으로 6자리 인증번호를 보냈어요!`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: translateAuthError(
          err instanceof Error ? err.message : 'network error'
        ),
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const targetEmail = normalizeCampusEmail(emailInput || otpSentEmail || '');
    const token = otpInput.replace(/\D/g, '').trim();

    if (!targetEmail || targetEmail === '@itc.ac.kr') {
      setFeedback({
        type: 'error',
        text: '인하공전 웹메일(@itc.ac.kr)을 입력한 후 인증번호를 받아주세요.',
      });
      return;
    }
    if (token.length !== 6) {
      setFeedback({
        type: 'error',
        text: '6자리 인증번호를 정확히 입력해 주세요.',
      });
      return;
    }

    setFeedback(null);
    setIsVerifyingOtp(true);

    if (!isSupabaseConfigured || !supabase) {
      setIsVerifyingOtp(false);
      onShowToast(`${targetEmail} 재학생 인증이 완료되었습니다!`);
      onAuthenticated(targetEmail, false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: targetEmail,
        token,
        type: 'email',
      });

      if (error) {
        setFeedback({
          type: 'error',
          text: translateAuthError(error.message),
        });
      } else {
        const verifiedEmail = data.user?.email || targetEmail;
        onShowToast(`${verifiedEmail} 재학생 인증 완료!`);
        onAuthenticated(verifiedEmail, false);
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: translateAuthError(
          err instanceof Error ? err.message : 'network error'
        ),
      });
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleSkip = () => {
    onShowToast('테스트용 재학생 계정(202412345@itc.ac.kr)으로 로그인했어요.');
    onAuthenticated('202412345@itc.ac.kr', true);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF7] overflow-y-auto phone-scroll px-4 pt-2 pb-4">
      {/* Header Row: Brand + Location + Skip */}
      <header className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-[38px] h-[38px] rounded-[11px] bg-[#2D4B86] flex items-center justify-center shadow-sm">
            {/* Scooter / Rider icon matching screenshot */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="6.5" cy="17.5" r="2.6" stroke="#FF8A1E" strokeWidth="2" />
              <circle cx="17.5" cy="17.5" r="2.6" stroke="#FF8A1E" strokeWidth="2" />
              <path
                d="M9 17.5H13.5L15.8 11.2H18.2M14 8.5H16.5L18.5 14M6.5 14.5C7.8 12.2 10.5 11.8 12.5 12.2"
                stroke="#FF8A1E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="7" y="8" width="4.5" height="3.2" rx="0.8" fill="#FF8A1E" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-[16px] font-extrabold text-[#1E3A8A] tracking-tight">
              인하라이더
            </div>
            <div className="text-[11px] font-bold text-[#A55110] -mt-0.5">
              InhaRider
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden xs:flex items-center gap-1 bg-white border border-[#EAE4DB] rounded-full px-2.5 py-1 text-[10.5px] font-medium text-[#475061] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <MapPin className="w-3 h-3 text-[#2D4B86] shrink-0" />
            <span className="whitespace-nowrap">인천 미추홀구 인하공전 캠퍼스</span>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="px-2.5 py-1.5 rounded-full bg-[#EEF2F9] hover:bg-[#E1E8F5] text-[#1E3A8A] text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            건너뛰기(Skip)
          </button>
        </div>
      </header>

      {/* Location strip on narrower layouts */}
      <div className="flex items-center justify-end mb-2 sm:hidden">
        <div className="inline-flex items-center gap-1 bg-white border border-[#EAE4DB] rounded-full px-2.5 py-1 text-[10.5px] font-medium text-[#475061]">
          <MapPin className="w-3 h-3 text-[#2D4B86]" />
          <span>인천 미추홀구 인하공전 캠퍼스</span>
        </div>
      </div>

      {/* Hero Card */}
      <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_4px_16px_rgba(30,58,138,0.04)] p-4 mb-3">
        <div className="inline-flex items-center gap-1.5 bg-[#EEF2F8] text-[#1E3A8A] px-3 py-1 rounded-full text-[11.5px] font-semibold mb-3">
          <GraduationCap className="w-3.5 h-3.5 text-[#2D4B86]" />
          <span>인하공업전문대학 재학생 전용</span>
        </div>

        <h1 className="text-[20px] leading-[1.34] font-extrabold text-[#1E3A8A] tracking-tight mb-3.5 break-keep">
          인하공전 재학생끼리 평균 1,200원으로 끝내는 캠퍼스 배달
        </h1>

        <div className="bg-[#F6F2EC] rounded-[12px] px-3.5 py-2.5 flex items-center justify-center gap-2.5 text-[12.5px] tabular-nums">
          <span className="text-[#7B828F] line-through font-medium">
            일반 배달비 3,500원
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" strokeWidth={2.5} />
          <span className="text-[#A54F0D] font-extrabold">
            인하라이더 N빵 1,200원
          </span>
        </div>
      </section>

      {/* Social Proof Bar */}
      <div className="bg-[#FDF4EA] border border-[#F4DFC7] rounded-[14px] px-3.5 py-2.5 mb-3 flex items-center gap-2 text-[12px] font-semibold text-[#2B313D] tabular-nums">
        <span className="w-2 h-2 rounded-full bg-[#FF8A1E] shrink-0" />
        <p className="truncate">
          지금 인하공전 재학생{' '}
          <span className="text-[#A54F0D] font-extrabold">412명</span> 인증 완료 · 오늘 매칭{' '}
          <span className="text-[#1E3A8A] font-extrabold">89건</span>
        </p>
      </div>

      {/* Main Auth Form Card */}
      <section className="bg-white rounded-[20px] border border-[#EFE9E0] shadow-[0_4px_16px_rgba(30,58,138,0.04)] p-4 mb-3">
        {/* Segmented Control */}
        <div className="grid grid-cols-2 bg-[#F4F0EA] p-1 rounded-[13px] mb-4">
          <button
            type="button"
            onClick={() => setAuthTab('email')}
            className={`py-2 px-2 rounded-[10px] text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
              authTab === 'email'
                ? 'bg-[#2D4B86] text-white shadow-sm'
                : 'text-[#5A6270] hover:text-[#1E3A8A]'
            }`}
          >
            학교 웹메일(@itc.ac.kr)
          </button>
          <button
            type="button"
            onClick={() => setAuthTab('ocr')}
            className={`py-2 px-2 rounded-[10px] text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
              authTab === 'ocr'
                ? 'bg-[#2D4B86] text-white shadow-sm'
                : 'text-[#5A6270] hover:text-[#1E3A8A]'
            }`}
          >
            모바일 학생증 OCR
          </button>
        </div>

        {authTab === 'email' ? (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="campus-email-input"
                className="block text-[12.5px] font-bold text-[#222834] mb-1.5"
              >
                인하공전 웹메일
              </label>
              <div className="flex items-stretch gap-2">
                <input
                  id="campus-email-input"
                  type="text"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="202412345@itc.ac.kr"
                  className="flex-1 min-w-0 bg-[#F6F2EC] border border-[#EAE3D8] focus:border-[#2D4B86] focus:bg-white rounded-[12px] px-3.5 py-2.5 text-[13.5px] text-[#1F242D] placeholder:text-[#8E95A2] outline-none transition-colors tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isSendingOtp}
                  className="shrink-0 bg-[#2D4B86] hover:bg-[#1E3A8A] disabled:opacity-60 text-white font-bold text-[12.5px] px-3.5 rounded-[12px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isSendingOtp ? '발송 중...' : '인증번호 받기'}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="otp-code-input"
                className="block text-[12.5px] font-bold text-[#222834] mb-1.5"
              >
                인증번호
              </label>
              <div className="relative flex items-center bg-[#F6F2EC] border border-[#EAE3D8] focus-within:border-[#2D4B86] focus-within:bg-white rounded-[12px] px-3.5 py-2.5 transition-colors">
                <input
                  id="otp-code-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6자리 인증번호 입력"
                  className="flex-1 min-w-0 bg-transparent text-[13.5px] text-[#1F242D] placeholder:text-[#8E95A2] outline-none tracking-wider tabular-nums"
                />
                <span className="text-[13px] font-bold text-[#A54F0D] tabular-nums ml-2 shrink-0">
                  {formatTimer(countdown)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#F6F2EC] border border-dashed border-[#C9C1B4] rounded-[14px] p-4 text-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-[#EEF2F8] text-[#2D4B86] flex items-center justify-center mx-auto">
              <Camera className="w-5 h-5" />
            </div>
            <div className="text-[13px] font-bold text-[#1E3A8A]">
              인하공전 모바일 학생증 자동 인식
            </div>
            <p className="text-[11.5px] text-[#5E6675] leading-relaxed">
              모바일 학생증 캡처 화면을 업로드하면 학과·학번을 자동 인식합니다. 빠른 인증을 위해 웹메일 OTP를 권장해요.
            </p>
            <button
              type="button"
              onClick={() => setAuthTab('email')}
              className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-[10px] bg-[#2D4B86] text-white text-[12px] font-bold cursor-pointer"
            >
              웹메일(@itc.ac.kr)로 10초 인증하기
            </button>
          </div>
        )}

        {feedback && (
          <div
            role="alert"
            className={`mt-3 rounded-[12px] px-3 py-2.5 text-[12px] font-medium flex items-start gap-2 leading-snug ${
              feedback.type === 'error'
                ? 'bg-[#FDECEC] text-[#B93838] border border-[#F7CACA]'
                : 'bg-[#E9F7EF] text-[#167342] border border-[#C6EBD5]'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </section>

      {/* Privacy Notice Card */}
      <div className="bg-[#EFF3F9] border border-[#E1E8F3] rounded-[14px] px-3.5 py-3 mb-4 flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-[#2D4B86] shrink-0 mt-0.5" />
        <p className="text-[12px] leading-[1.45] text-[#2E384B] font-medium">
          학번·실명은 비공개 처리되며, 인증 정보는 재학 확인 직후 즉시 파기됩니다.
        </p>
      </div>

      {/* Bottom Sticky-feeling Primary CTA */}
      <div className="mt-auto pt-1">
        <button
          type="button"
          onClick={handleVerifyOtp}
          disabled={isVerifyingOtp}
          className="w-full h-[50px] rounded-[16px] bg-[#2D4B86] hover:bg-[#1E3A8A] active:scale-[0.99] disabled:opacity-60 text-white font-bold text-[15px] shadow-[0_6px_16px_rgba(30,58,138,0.2)] transition-all cursor-pointer"
        >
          {isVerifyingOtp ? '인증 확인 중...' : '재학생 인증 완료하고 시작하기'}
        </button>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { PhoneFrame } from './components/PhoneFrame';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_MOCK_REQUESTS,
} from './data/mockData';
import {
  fetchDeliveryRequests,
  insertDeliveryRequest,
  isSupabaseConfigured,
  supabase,
  type NewDeliveryRequestPayload,
} from './lib/supabase';
import { CampusZonesScreen } from './screens/CampusZonesScreen';
import { ChatScreen } from './screens/ChatScreen';
import { HomeFeedScreen } from './screens/HomeFeedScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RequestCreateScreen } from './screens/RequestCreateScreen';
import { RequestDetailsScreen } from './screens/RequestDetailsScreen';
import type { ChatMessage, DeliveryRequest, ScreenId } from './types';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('onboarding');
  const [userEmail, setUserEmail] = useState<string>('202412345@itc.ac.kr');
  const [requests, setRequests] = useState<DeliveryRequest[]>(
    INITIAL_MOCK_REQUESTS
  );
  const [isLoadingFeed, setIsLoadingFeed] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<DeliveryRequest>(
    INITIAL_MOCK_REQUESTS[0]
  );

  // Chat & matching state
  const [chatZone, setChatZone] = useState<string>('5호관 로비');
  const [chatRiderInfo, setChatRiderInfo] = useState<string>(
    '기계공학과 22학번 · 매너학점 4.45★'
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    INITIAL_CHAT_MESSAGES
  );
  const [isDeliveryCompleted, setIsDeliveryCompleted] = useState<boolean>(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Load delivery_requests from Supabase with safe fallback to mock data
  const loadRequests = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setRequests(INITIAL_MOCK_REQUESTS);
      return;
    }
    setIsLoadingFeed(true);
    const { data, error } = await fetchDeliveryRequests();
    setIsLoadingFeed(false);

    if (!error && data && data.length > 0) {
      setRequests(data);
    } else {
      setRequests((prev) =>
        prev.length > 0 ? prev : INITIAL_MOCK_REQUESTS
      );
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  // Supabase Realtime subscription for delivery_requests
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel('delivery_requests_realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'delivery_requests',
        },
        (payload) => {
          const inserted = payload.new as DeliveryRequest;
          if (!inserted || !inserted.id) return;
          setRequests((prev) => {
            if (prev.some((item) => item.id === inserted.id)) {
              return prev;
            }
            return [inserted, ...prev];
          });
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, []);

  const handleAuthenticated = (email: string) => {
    setUserEmail(email);
    setCurrentScreen('home');
  };

  const handleSelectRequest = (req: DeliveryRequest) => {
    setSelectedRequest(req);
    setCurrentScreen('details');
  };

  const handleConfirmMatch = (zone: string, photoProof: boolean) => {
    const cleanZone = zone.includes('로비') ? zone : `${zone} 로비`;
    setChatZone(cleanZone);
    setChatRiderInfo(
      selectedRequest.requester_info || '기계공학과 22학번 · 매너학점 4.45★'
    );
    setIsDeliveryCompleted(false);
    setChatMessages([
      {
        id: `msg-sys-${Date.now()}`,
        sender: 'system',
        type: 'receipt',
        text: `${selectedRequest.pickup_place} 매장 픽업 영수증이 등록되었습니다.`,
      },
      {
        id: `msg-rider-${Date.now() + 1}`,
        sender: 'rider',
        type: 'text',
        text: `방금 픽업하고 정문 쪽으로 올라가는 중이에요! ${cleanZone} 엘리베이터 앞 테이블에 두고 ${
          photoProof ? '사진 찍어드릴까요' : '직접 전달할까요'
        }, 직접 전달할까요?`,
        time: '12:36',
      },
    ]);
    showToast(`${cleanZone} 안심결제 및 라이더 매칭이 확정되었습니다!`);
    setCurrentScreen('chat');
  };

  const handleCreateRequest = async (payload: NewDeliveryRequestPayload) => {
    const { data, error } = await insertDeliveryRequest(payload);

    if (data && !error) {
      setRequests((prev) => {
        if (prev.some((item) => item.id === data.id)) return prev;
        return [data, ...prev];
      });
      showToast('배달·심부름 요청이 홈 피드에 실시간 등록되었어요!');
    } else {
      // Graceful local/mock fallback if Supabase table/RLS blocks or is unconfigured
      const fallbackItem: DeliveryRequest = {
        ...payload,
        id: `local-${Date.now()}`,
        created_at: new Date().toISOString(),
      };
      setRequests((prev) => [fallbackItem, ...prev]);
      showToast('배달·심부름 요청이 홈 피드에 등록되었어요!');
    }

    setCurrentScreen('home');
  };

  const handleSendChatMessage = (
    text: string,
    type: 'text' | 'photo' = 'text'
  ) => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const newMsg: ChatMessage = {
      id: `me-${Date.now()}`,
      sender: 'me',
      type,
      text,
      time: `${hh}:${mm}`,
    };
    setChatMessages((prev) => [...prev, newMsg]);
  };

  const handleCompleteDelivery = () => {
    setIsDeliveryCompleted(true);
    showToast('수령 완료 확인! 안심결제 금액이 라이더에게 정산되었습니다.');
  };

  const handleLogout = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore signOut errors
      }
    }
    setCurrentScreen('onboarding');
    showToast('로그아웃되어 인증 화면으로 이동했어요.');
  };

  const showBottomNav =
    currentScreen !== 'onboarding' && currentScreen !== 'details';

  return (
    <PhoneFrame
      toastMessage={toastMessage}
      bottomNav={
        showBottomNav ? (
          <BottomNav
            currentScreen={currentScreen}
            onNavigate={setCurrentScreen}
            unreadChatCount={isDeliveryCompleted ? 0 : 1}
          />
        ) : undefined
      }
    >
      {currentScreen === 'onboarding' && (
        <OnboardingScreen
          onAuthenticated={handleAuthenticated}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'home' && (
        <HomeFeedScreen
          requests={requests}
          isLoading={isLoadingFeed}
          onSelectRequest={handleSelectRequest}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'details' && (
        <RequestDetailsScreen
          request={selectedRequest}
          onBack={() => setCurrentScreen('home')}
          onConfirmMatch={handleConfirmMatch}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'request' && (
        <RequestCreateScreen
          userEmail={userEmail}
          onSubmitRequest={handleCreateRequest}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'chat' && (
        <ChatScreen
          selectedZone={chatZone}
          riderInfo={chatRiderInfo}
          messages={chatMessages}
          isCompleted={isDeliveryCompleted}
          onBack={() => setCurrentScreen('home')}
          onChangeZone={(zone) => {
            const label = zone.includes('로비') ? zone : `${zone} 로비`;
            setChatZone(label);
            showToast(`수령존이 '${label}'(으)로 변경되었습니다.`);
          }}
          onSendMessage={handleSendChatMessage}
          onCompleteDelivery={handleCompleteDelivery}
        />
      )}

      {currentScreen === 'profile' && (
        <ProfileScreen
          userEmail={userEmail}
          onNavigate={setCurrentScreen}
          onShowToast={showToast}
          onLogout={handleLogout}
        />
      )}

      {currentScreen === 'zones' && (
        <CampusZonesScreen
          onSelectZoneForRequest={(zoneName) => {
            showToast(`${zoneName} 수령존으로 배달 요청을 시작할 수 있어요!`);
            setCurrentScreen('request');
          }}
        />
      )}
    </PhoneFrame>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import ContactCard from './components/ContactCard';
import ContactTable from './components/ContactTable';
import NewContactModal from './components/NewContactModal';
import CsvUploadModal from './components/CsvUploadModal';
import { contacts as initialContacts } from './data';
import type { Contact } from './types';

interface AnalyzeResult {
  약속날짜: string | null;
  약속장소: string | null;
  요약내용: string;
  상대방이름: string | null;
}

export default function Home() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [chatText, setChatText] = useState('');
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);
  const [editedResult, setEditedResult] = useState<AnalyzeResult | null>(null);
  const [selectedContactId, setSelectedContactId] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isAnalyzeExpanded, setIsAnalyzeExpanded] = useState(false);

  // D-Day 계산 및 정렬된 contacts
  const sortedContacts = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const contactsWithDDay = contacts.map((contact) => {
      const lastContactDate = new Date(contact.lastContactDate);
      lastContactDate.setHours(0, 0, 0, 0);

      const intervalDays = contact.contactFrequencyDays || 30;
      const nextContactDate = new Date(lastContactDate);
      nextContactDate.setDate(lastContactDate.getDate() + intervalDays);

      // D-Day 계산 (오늘부터 다음 연락일까지의 일수)
      const diffTime = nextContactDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      const isOverdue = diffDays < 0;

      return {
        contact,
        dDay: diffDays,
        isOverdue,
        nextContactDate: nextContactDate.toISOString().split('T')[0],
      };
    });

    // 정렬: Overdue 먼저, 그 다음 D-Day가 작은 순서대로 (임박한 순서)
    return contactsWithDDay.sort((a, b) => {
      // Overdue 우선
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;

      // 둘 다 Overdue이거나 둘 다 아닌 경우, D-Day가 작은 순서대로
      return a.dDay - b.dDay;
    });
  }, [contacts]);

  const todayContacts = useMemo(() => {
    // D-Day가 0 이하인 사람들 (오늘 또는 지난 사람들) 중 상위 3명
    return sortedContacts
      .filter((item) => item.dDay <= 0)
      .slice(0, 3)
      .map((item) => item.contact);
  }, [sortedContacts]);

  // 요약 스탯 계산
  const stats = useMemo(() => {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayStr = firstDayOfMonth.toISOString().split('T')[0];

    const totalContacts = contacts.length;
    const overdueCount = sortedContacts.filter((item) => item.isOverdue).length;
    const contactedThisMonth = contacts.filter((contact) => {
      const lastContact = new Date(contact.lastContactDate);
      return lastContact >= firstDayOfMonth;
    }).length;

    return {
      total: totalContacts,
      overdue: overdueCount,
      contactedThisMonth,
    };
  }, [contacts, sortedContacts]);

  const handleAddContact = async (
    payload: Omit<Contact, 'id' | 'lastContactDate' | 'nextContactDate'> & {
      contactFrequencyDays: number;
    },
  ) => {
    try {
      const response = await fetch('/api/contacts/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '인물 추가 중 오류가 발생했습니다.');
      }

      const data = await response.json();
      if (data.contact) {
        setContacts((prev) => [data.contact, ...prev]);
      }
    } catch (error) {
      console.error('Failed to add contact:', error);
      alert(error instanceof Error ? error.message : '인물 추가 중 오류가 발생했습니다.');
    }
  };

  const handleCsvUploadSuccess = async (count: number) => {
    // 업로드 성공 후 데이터 새로고침
    await loadContactsFromSupabase();
    alert(`${count}개의 인물이 성공적으로 추가되었습니다.`);
  };

  const loadContactsFromSupabase = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/contacts');
      if (response.ok) {
        const data = await response.json();
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/page.tsx:134',message:'Contacts loaded from Supabase',data:{contactCount:data.contacts?.length || 0,firstContactId:data.contacts?.[0]?.id,firstContactIdType:typeof data.contacts?.[0]?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
        if (data.contacts) {
          setContacts(data.contacts);
        }
      } else {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/page.tsx:141',message:'Failed to load contacts',data:{status:response.status,statusText:response.statusText},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
      }
    } catch (error) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/page.tsx:142',message:'Exception loading contacts',data:{errorMessage:error instanceof Error ? error.message : 'Unknown error'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
      // #endregion
      console.error('Failed to load contacts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!chatText.trim()) {
      setAnalyzeError('대화 내용을 입력해주세요.');
      return;
    }

    setIsAnalyzing(true);
    setAnalyzeError(null);
    setAnalyzeResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: chatText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '분석 중 오류가 발생했습니다.');
      }

      const data: AnalyzeResult = await response.json();
      setAnalyzeResult(data);
      setEditedResult(data); // 편집 가능한 복사본 생성
      setSelectedContactId(''); // 인물 선택 초기화
      setSaveSuccess(false);
      setSaveError(null);
    } catch (error) {
      setAnalyzeError(
        error instanceof Error ? error.message : '분석 중 오류가 발생했습니다.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleComplete = async (contactId: string) => {
    try {
      console.log('Completing contact:', contactId);
      
      const response = await fetch('/api/contact/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contactId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API error response:', {
          status: response.status,
          statusText: response.statusText,
          errorData,
        });
        throw new Error(errorData.error || '완료 처리 중 오류가 발생했습니다.');
      }

      const result = await response.json();
      console.log('Complete success:', result);

      // 연락 날짜가 업데이트되었으므로 contacts 리스트 새로고침
      await loadContactsFromSupabase();
    } catch (error) {
      console.error('Complete error details:', {
        error,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        contactId,
      });
      alert(error instanceof Error ? error.message : '완료 처리 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async (contactId: string) => {
    // 안전장치: 확인 다이얼로그
    const confirmed = window.confirm(
      '정말 이 인물을 삭제하시겠습니까? 복구할 수 없습니다.'
    );

    if (!confirmed) {
      return;
    }

    try {
      console.log('Deleting contact:', contactId);

      const response = await fetch('/api/contact/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: contactId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Delete API error response:', {
          status: response.status,
          statusText: response.statusText,
          errorData,
        });
        throw new Error(errorData.error || '삭제 중 오류가 발생했습니다.');
      }

      const result = await response.json();
      console.log('Delete success:', result);

      // 삭제 성공 시 contacts 리스트 새로고침
      await loadContactsFromSupabase();
    } catch (error) {
      console.error('Delete error details:', {
        error,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        contactId,
      });
      alert(error instanceof Error ? error.message : '삭제 중 오류가 발생했습니다.');
    }
  };

  const handleSave = async () => {
    if (!selectedContactId) {
      const errorMsg = '인물을 선택해주세요.';
      setSaveError(errorMsg);
      console.error('Save validation error:', errorMsg);
      alert(errorMsg);
      return;
    }

    if (!editedResult) {
      const errorMsg = '저장할 데이터가 없습니다.';
      setSaveError(errorMsg);
      console.error('Save validation error:', errorMsg);
      alert(errorMsg);
      return;
    }

    if (!editedResult.요약내용 || editedResult.요약내용.trim() === '') {
      const errorMsg = '요약 내용을 입력해주세요.';
      setSaveError(errorMsg);
      console.error('Save validation error:', errorMsg);
      alert(errorMsg);
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const requestBody = {
        contactId: selectedContactId,
        summary: editedResult.요약내용.trim(),
        appointmentDate: editedResult.약속날짜 || null,
        appointmentLocation: editedResult.약속장소 || null,
        chatContent: chatText || null,
      };

      console.log('Saving interaction:', requestBody);

      const response = await fetch('/api/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError);
          errorData = { error: `서버 오류 (${response.status}): ${response.statusText}` };
        }

        console.error('Save API error response:', {
          status: response.status,
          statusText: response.statusText,
          errorData,
          requestBody,
        });

        const errorMsg = errorData.error || errorData.details || '저장 중 오류가 발생했습니다.';
        setSaveError(errorMsg);
        alert(`저장 실패: ${errorMsg}`);
        throw new Error(errorMsg);
      }

      const result = await response.json();
      console.log('Save success:', result);

      setSaveSuccess(true);
      // 연락 날짜가 업데이트되었으므로 contacts 리스트 새로고침
      await loadContactsFromSupabase();
      
      // 성공 후 2초 뒤에 메시지 숨기기
      setTimeout(() => {
        setSaveSuccess(false);
      }, 2000);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : '저장 중 오류가 발생했습니다.';
      setSaveError(errorMsg);
      console.error('Save error details:', {
        error,
        message: errorMsg,
        stack: error instanceof Error ? error.stack : undefined,
        selectedContactId,
        editedResult,
      });
      if (!errorMsg.includes('인물을 선택') && !errorMsg.includes('요약 내용')) {
        alert(`저장 실패: ${errorMsg}`);
      }
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    // 컴포넌트 마운트 시 Supabase에서 데이터 로드 시도
    loadContactsFromSupabase();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 상단 네비게이션 바 */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-gray-50/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Connect K
            </span>
            <span className="text-lg font-semibold text-slate-900">
              인맥 관리 대시보드
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsCsvModalOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white border border-gray-300 px-3 sm:px-4 text-xs sm:text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
            >
              📄 CSV 업로드
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-white border border-gray-300 px-3 sm:px-4 text-xs sm:text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
            >
              + 새 인물 추가
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* 상단 요약 스탯 */}
        <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  총 인맥 수
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.total}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  🚨 연락 시급
                </p>
                <p className="text-3xl font-bold text-red-600">
                  {stats.overdue}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  이번 달 연락 완료
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {stats.contactedThisMonth}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* 카카오톡 대화 분석 섹션 (Accordion) */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => setIsAnalyzeExpanded(!isAnalyzeExpanded)}
            className="w-full bg-white rounded-xl shadow-md border border-slate-200 p-4 flex items-center justify-between hover:shadow-lg transition-shadow"
          >
            <h2 className="text-xl font-semibold text-gray-800">
              카카오톡 대화 분석
            </h2>
            <svg
              className={`w-5 h-5 text-gray-600 transition-transform ${
                isAnalyzeExpanded ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {isAnalyzeExpanded && (
            <div className="mt-4 bg-white rounded-xl shadow-md border border-slate-200 p-6">
            <textarea
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="카카오톡 대화 내용을 붙여넣으세요..."
              className="w-full h-48 px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none transition-colors"
            />
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing || !chatText.trim()}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-5 sm:px-6 text-sm font-medium text-white shadow-sm hover:bg-primary-soft disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isAnalyzing ? '분석 중...' : '분석하기'}
              </button>
            </div>

            {analyzeError && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{analyzeError}</p>
              </div>
            )}

            {editedResult && (
              <div className="mt-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  분석 결과 (수정 가능)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      상대방 이름
                    </p>
                    <input
                      type="text"
                      value={editedResult.상대방이름 || ''}
                      onChange={(e) =>
                        setEditedResult({
                          ...editedResult,
                          상대방이름: e.target.value || null,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
                      placeholder="상대방 이름"
                    />
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      약속 날짜 (YYYY-MM-DD)
                    </p>
                    <input
                      type="text"
                      value={editedResult.약속날짜 || ''}
                      onChange={(e) =>
                        setEditedResult({
                          ...editedResult,
                          약속날짜: e.target.value || null,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
                      placeholder="2024-01-20"
                    />
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm md:col-span-2">
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      약속 장소
                    </p>
                    <input
                      type="text"
                      value={editedResult.약속장소 || ''}
                      onChange={(e) =>
                        setEditedResult({
                          ...editedResult,
                          약속장소: e.target.value || null,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
                      placeholder="약속 장소"
                    />
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm md:col-span-2">
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      요약 내용
                    </p>
                    <textarea
                      value={editedResult.요약내용}
                      onChange={(e) =>
                        setEditedResult({
                          ...editedResult,
                          요약내용: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none transition-colors"
                      rows={3}
                      placeholder="요약 내용"
                    />
                  </div>
                </div>

                {/* 인물 선택 드롭다운 */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    인물 선택 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedContactId}
                    onChange={(e) => setSelectedContactId(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent/40 focus:border-accent bg-white transition-colors"
                  >
                    <option value="">인물을 선택하세요</option>
                    {contacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.name} ({contact.company || '소속 없음'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 저장 버튼 및 메시지 */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    {saveError && (
                      <p className="text-sm text-red-600">{saveError}</p>
                    )}
                    {saveSuccess && (
                      <p className="text-sm text-green-600">
                        저장되었습니다! 연락 날짜가 업데이트되었습니다.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving || !selectedContactId}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-5 sm:px-6 text-sm font-medium text-white shadow-sm hover:bg-primary-soft disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSaving ? '저장 중...' : '저장하기'}
                  </button>
                </div>
              </div>
            )}
            </div>
          )}
        </div>

        {/* 연락해야 할 사람 섹션 */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            연락해야 할 사람 (우선순위 순)
          </h2>
          {sortedContacts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedContacts.map(({ contact, dDay, isOverdue }) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  dDay={dDay}
                  isOverdue={isOverdue}
                  onComplete={handleComplete}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 border border-gray-200 text-center">
              <p className="text-gray-500">연락해야 할 사람이 없습니다.</p>
            </div>
          )}
        </div>

        {/* 전체 인물 리스트 섹션 */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            전체 인물 리스트
          </h2>
          <ContactTable contacts={contacts} />
        </div>
      </div>

      <NewContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddContact}
      />

      <CsvUploadModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onUploadSuccess={handleCsvUploadSuccess}
      />
    </div>
  );
}

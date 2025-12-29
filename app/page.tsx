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
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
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

  const handleAddContact = (
    payload: Omit<Contact, 'id' | 'lastContactDate' | 'nextContactDate'> & {
      contactFrequencyDays: number;
    },
  ) => {
    const now = new Date();
    const id = String(Date.now());

    const lastContactDate = now.toISOString().split('T')[0];
    const next = new Date(now);
    next.setDate(
      now.getDate() + (payload.contactFrequencyDays || 30),
    );
    const nextContactDate = next.toISOString().split('T')[0];

    const newContact: Contact = {
      id,
      lastContactDate,
      nextContactDate,
      ...payload,
    };

    setContacts((prev) => [newContact, ...prev]);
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
        if (data.contacts && data.contacts.length > 0) {
          setContacts(data.contacts);
        }
      }
    } catch (error) {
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

  const handleSave = async () => {
    if (!selectedContactId) {
      setSaveError('인물을 선택해주세요.');
      return;
    }

    if (!editedResult) {
      setSaveError('저장할 데이터가 없습니다.');
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const response = await fetch('/api/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contactId: selectedContactId,
          summary: editedResult.요약내용,
          appointmentDate: editedResult.약속날짜,
          appointmentLocation: editedResult.약속장소,
          chatContent: chatText,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '저장 중 오류가 발생했습니다.');
      }

      setSaveSuccess(true);
      // 연락 날짜가 업데이트되었으므로 contacts 리스트 새로고침
      await loadContactsFromSupabase();
      
      // 성공 후 2초 뒤에 메시지 숨기기
      setTimeout(() => {
        setSaveSuccess(false);
      }, 2000);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : '저장 중 오류가 발생했습니다.',
      );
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              인맥 관리 대시보드
            </h1>
            <p className="text-gray-600">
              연락해야 할 사람들을 관리하세요
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsCsvModalOpen(true)}
              className="inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700"
            >
              📄 CSV 업로드
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
            >
              + 새 인물 추가
            </button>
          </div>
        </div>

        {/* 카카오톡 대화 분석 섹션 */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            카카오톡 대화 분석
          </h2>
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <textarea
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="카카오톡 대화 내용을 붙여넣으세요..."
              className="w-full h-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing || !chatText.trim()}
                className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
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
                    className="inline-flex items-center justify-center rounded-lg bg-green-600 px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? '저장 중...' : '저장하기'}
                  </button>
                </div>
              </div>
            )}
          </div>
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

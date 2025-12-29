'use client';

import { useState } from 'react';
import Papa from 'papaparse';

interface CsvUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (count: number) => void;
}

interface CsvRow {
  name?: string;
  company?: string;
  position?: string;
  email?: string;
  phone?: string;
  contactFrequencyDays?: string;
  birthday?: string;
  birthdayType?: string;
  notes?: string;
}

export default function CsvUploadModal({
  isOpen,
  onClose,
  onUploadSuccess,
}: CsvUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<CsvRow[]>([]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      setError('CSV 파일만 업로드 가능합니다.');
      return;
    }

    setFile(selectedFile);
    setError(null);

    // 파일 미리보기
    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setPreview(results.data as CsvRow[]);
      },
      error: (error) => {
        setError(`CSV 파싱 오류: ${error.message}`);
      },
    });
  };

  const handleUpload = async () => {
    if (!file) {
      setError('파일을 선택해주세요.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // CSV 파일을 텍스트로 읽기
      const text = await file.text();

      // CSV 파싱
      Papa.parse<CsvRow>(text, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          try {
            // API 라우트로 데이터 전송
            const response = await fetch('/api/contacts/upload', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ contacts: results.data }),
            });

            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.error || '업로드 실패');
            }

            const data = await response.json();
            onUploadSuccess(data.count || 0);
            handleClose();
          } catch (err) {
            setError(
              err instanceof Error ? err.message : '업로드 중 오류가 발생했습니다.',
            );
          } finally {
            setIsUploading(false);
          }
        },
        error: (error: any) => {
          setError(`CSV 파싱 오류: ${error.message}`);
          setIsUploading(false);
        },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '파일 읽기 중 오류가 발생했습니다.',
      );
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setPreview([]);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              CSV 파일 업로드
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CSV 파일 선택
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-accent-soft file:text-primary hover:file:bg-accent/20 transition-colors"
            />
            <p className="mt-2 text-xs text-gray-500">
              CSV 파일 형식: name, company, position, email, phone,
              contactFrequencyDays, birthday, birthdayType, notes
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {preview.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                미리보기 ({preview.length}개 행)
              </h3>
              <div className="border border-gray-200 rounded-lg overflow-x-auto max-h-64">
                <table className="min-w-full divide-y divide-gray-200 text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-2 py-1 text-left">이름</th>
                      <th className="px-2 py-1 text-left">소속</th>
                      <th className="px-2 py-1 text-left">직함</th>
                      <th className="px-2 py-1 text-left">이메일</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {preview.slice(0, 5).map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-2 py-1">{row.name || '-'}</td>
                        <td className="px-2 py-1">{row.company || '-'}</td>
                        <td className="px-2 py-1">{row.position || '-'}</td>
                        <td className="px-2 py-1">{row.email || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 5 && (
                  <p className="p-2 text-xs text-gray-500 text-center">
                    ... 외 {preview.length - 5}개 행
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isUploading}
              className="px-4 min-h-[44px] text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="px-4 min-h-[44px] text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-soft disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {isUploading ? '업로드 중...' : '업로드'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}



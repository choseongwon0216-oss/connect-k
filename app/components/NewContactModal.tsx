import { useState, FormEvent } from 'react';
import { Contact } from '../types';

type BirthdayType = 'solar' | 'lunar';

interface NewContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (contact: Omit<Contact, 'id' | 'lastContactDate' | 'nextContactDate'> & { contactFrequencyDays: number }) => void;
}

export default function NewContactModal({
  isOpen,
  onClose,
  onSave,
}: NewContactModalProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [contactFrequencyDays, setContactFrequencyDays] = useState<number>(30);
  const [birthday, setBirthday] = useState('');
  const [birthdayType, setBirthdayType] = useState<BirthdayType>('solar');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const reset = () => {
    setName('');
    setCompany('');
    setPosition('');
    setEmail('');
    setPhone('');
    setContactFrequencyDays(30);
    setBirthday('');
    setBirthdayType('solar');
    setNotes('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      company: company.trim(),
      position: position.trim(),
      email: email.trim(),
      phone: phone.trim(),
      notes: notes.trim() || undefined,
      contactFrequencyDays,
      birthday: birthday || undefined,
      birthdayType,
    });
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            새 인물 등록
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-4 sm:px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              이름 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
              placeholder="예: 김철수"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                소속
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
                placeholder="예: 테크스타트업"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                직함
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
                placeholder="예: CEO"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                이메일
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
                placeholder="예: name@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                전화번호
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
                placeholder="예: 010-1234-5678"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                연락 주기 (일)
              </label>
              <input
                type="number"
                min={1}
                value={contactFrequencyDays}
                onChange={(e) =>
                  setContactFrequencyDays(
                    Number.isNaN(Number(e.target.value))
                      ? 1
                      : Number(e.target.value),
                  )
                }
                className="w-full rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                생일
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
                />
                <select
                  value={birthdayType}
                  onChange={(e) =>
                    setBirthdayType(e.target.value as BirthdayType)
                  }
                  className="w-28 rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm transition-colors"
                >
                  <option value="solar">양력</option>
                  <option value="lunar">음력</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              메모
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-200 focus:border-accent focus:ring-2 focus:ring-accent/40 text-sm resize-none transition-colors"
              placeholder="기억해두고 싶은 내용을 적어두세요."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 min-h-[44px] rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 min-h-[44px] rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary-soft transition-colors shadow-sm"
            >
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}




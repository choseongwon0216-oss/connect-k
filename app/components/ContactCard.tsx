import { Contact } from '../types';

interface ContactCardProps {
  contact: Contact;
  dDay?: number | null;
  isOverdue?: boolean;
  onComplete?: (contactId: string) => void;
  onDelete?: (contactId: string) => void;
}

export default function ContactCard({
  contact,
  dDay,
  isOverdue,
  onComplete,
  onDelete,
}: ContactCardProps) {
  const renderBirthday = () => {
    if (!contact.birthday) return null;

    const label =
      contact.birthdayType === 'lunar' ? '생일 (음력)' : '생일 (양력)';

    return (
      <div className="flex items-center text-gray-600">
        <span className="font-medium mr-2">{label}:</span>
        <span>{contact.birthday}</span>
      </div>
    );
  };

  const handleCall = () => {
    if (contact.phone) {
      window.location.href = `tel:${contact.phone}`;
    }
  };

  const handleKakaoShare = () => {
    const message = `안녕하세요 ${contact.name}님!`;
    const kakaoUrl = `https://open.kakao.com/o/sendMessage?text=${encodeURIComponent(message)}`;
    window.open(kakaoUrl, '_blank');
  };

  const handleComplete = async () => {
    if (onComplete) {
      onComplete(contact.id);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(contact.id);
    }
  };

  const renderDDay = () => {
    if (dDay === null || dDay === undefined) return null;

    if (isOverdue) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-500 text-white">
          D+{Math.abs(dDay)}
        </span>
      );
    } else if (dDay === 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-orange-500 text-white">
          D-Day
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-500 text-white">
          D-{dDay}
        </span>
      );
    }
  };

  return (
    <div
      className={`rounded-xl shadow-md p-6 border hover:shadow-lg transition-shadow bg-white border-gray-200 ${
        isOverdue ? 'border-l-4 border-l-red-500' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-xl font-semibold text-gray-900">
              {contact.name}
            </h3>
          </div>
          <p className="text-sm text-gray-600">
            {contact.company} · {contact.position}
          </p>
        </div>
        <div className="flex items-start gap-2">
          {renderDDay()}
          <div className="flex gap-1">
            <button
            type="button"
            onClick={handleComplete}
            className="inline-flex h-11 w-11 items-center justify-center text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
            title="연락 완료"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </button>
          {contact.phone && (
            <button
              type="button"
              onClick={handleCall}
              className="inline-flex h-11 w-11 items-center justify-center text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="전화하기"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </button>
          )}
          <button
            type="button"
            onClick={handleKakaoShare}
            className="inline-flex h-11 w-11 items-center justify-center text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
            title="카톡 공유하기"
          >
            <svg
              className="w-4 h-4"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 3c5.799 0 10.5 3.664 10.5 8.185 0 4.52-4.701 8.184-10.5 8.184a13.5 13.5 0 01-1.78-.123l-4.29.89.892-4.344c-1.14-1.174-1.822-2.607-1.822-4.107C5.5 6.664 10.201 3 12 3z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex h-11 w-11 items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="삭제"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
          </div>
        </div>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex items-center text-gray-600">
          <span className="font-medium mr-2">이메일:</span>
          <span>{contact.email}</span>
        </div>
        <div className="flex items-center text-gray-600">
          <span className="font-medium mr-2">전화:</span>
          <span>{contact.phone}</span>
        </div>
        {typeof contact.contactFrequencyDays === 'number' && (
          <div className="flex items-center text-gray-600">
            <span className="font-medium mr-2">연락 주기:</span>
            <span>{contact.contactFrequencyDays}일</span>
          </div>
        )}
        {renderBirthday()}
        {contact.notes && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-gray-700 italic">{contact.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}


import { Contact } from '../types';

interface ContactCardProps {
  contact: Contact;
  dDay?: number | null;
  isOverdue?: boolean;
}

export default function ContactCard({ contact, dDay, isOverdue }: ContactCardProps) {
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

  const renderDDay = () => {
    if (dDay === null || dDay === undefined) return null;

    if (isOverdue) {
      return (
        <div className="flex items-center">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            D+{Math.abs(dDay)} (연락 지연)
          </span>
        </div>
      );
    } else if (dDay === 0) {
      return (
        <div className="flex items-center">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
            D-Day (오늘)
          </span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            D-{dDay}
          </span>
        </div>
      );
    }
  };

  return (
    <div
      className={`rounded-lg shadow-md p-6 border hover:shadow-lg transition-shadow ${
        isOverdue
          ? 'bg-red-50 border-red-300'
          : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-xl font-semibold text-gray-900">
              {contact.name}
            </h3>
            {renderDDay()}
          </div>
          <p className="text-sm text-gray-600">
            {contact.company} · {contact.position}
          </p>
        </div>
        <div className="flex gap-1 ml-2">
          {contact.phone && (
            <button
              type="button"
              onClick={handleCall}
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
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
            className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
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


export interface Contact {
  id: string;
  name: string;
  company: string;
  position: string;
  email: string;
  phone: string;
  lastContactDate: string;
  nextContactDate: string;
  notes?: string;
  /** 연락 주기 (일 단위) */
  contactFrequencyDays?: number;
  /** 생일 (YYYY-MM-DD 형식, 양력 기준 날짜) */
  birthday?: string;
  /** 생일 타입: 'solar'(양력) | 'lunar'(음력) */
  birthdayType?: 'solar' | 'lunar';
}


import { Contact } from './types';

export const contacts: Contact[] = [
  {
    id: '1',
    name: '김철수',
    company: '테크스타트업',
    position: 'CEO',
    email: 'kim@techstartup.com',
    phone: '010-1234-5678',
    lastContactDate: '2024-01-10',
    nextContactDate: '2024-01-20',
    notes: '신규 프로젝트 논의 필요',
  },
  {
    id: '2',
    name: '이영희',
    company: '디자인스튜디오',
    position: '디자인 디렉터',
    email: 'lee@designstudio.com',
    phone: '010-2345-6789',
    lastContactDate: '2024-01-15',
    nextContactDate: '2024-01-20',
    notes: '포트폴리오 리뷰 예정',
  },
  {
    id: '3',
    name: '박민수',
    company: '마케팅 에이전시',
    position: '마케팅 매니저',
    email: 'park@marketing.com',
    phone: '010-3456-7890',
    lastContactDate: '2024-01-12',
    nextContactDate: '2024-01-20',
    notes: '협업 제안 논의',
  },
  {
    id: '4',
    name: '정수진',
    company: '금융회사',
    position: '투자담당',
    email: 'jung@finance.com',
    phone: '010-4567-8901',
    lastContactDate: '2024-01-18',
    nextContactDate: '2024-01-25',
    notes: '투자 검토 중',
  },
  {
    id: '5',
    name: '최동욱',
    company: 'IT 컨설팅',
    position: '시니어 컨설턴트',
    email: 'choi@itconsulting.com',
    phone: '010-5678-9012',
    lastContactDate: '2024-01-14',
    nextContactDate: '2024-01-22',
    notes: '기술 자문 요청',
  },
  {
    id: '6',
    name: '한지은',
    company: '미디어 그룹',
    position: '편집장',
    email: 'han@media.com',
    phone: '010-6789-0123',
    lastContactDate: '2024-01-16',
    nextContactDate: '2024-01-23',
    notes: '기고문 검토',
  },
];

// 오늘 날짜 기준으로 연락해야 할 사람 필터링
export function getTodayContacts(): Contact[] {
  const today = new Date().toISOString().split('T')[0];
  const filtered = contacts.filter(
    (contact) => contact.nextContactDate === today
  );
  
  // 데모용: 오늘 날짜에 해당하는 사람이 없으면 처음 3명을 반환
  if (filtered.length === 0) {
    return contacts.slice(0, 3);
  }
  
  return filtered.slice(0, 3);
}


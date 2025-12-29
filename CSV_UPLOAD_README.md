# CSV 업로드 기능 사용 가이드

## 설정 방법

### 1. Supabase 프로젝트 생성 및 설정

1. [Supabase](https://supabase.com)에 가입하고 새 프로젝트를 생성합니다.
2. 프로젝트 설정에서 API 키를 확인합니다:
   - Settings → API → Project URL
   - Settings → API → anon/public key

### 2. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. 데이터베이스 테이블 생성

Supabase 대시보드의 SQL Editor에서 `supabase-schema.sql` 파일의 내용을 실행하여 `contacts` 테이블을 생성합니다.

## CSV 파일 형식

CSV 파일은 다음 컬럼을 포함해야 합니다:

| 컬럼명 | 필수 | 설명 | 예시 |
|--------|------|------|------|
| name | ✅ | 이름 | 김철수 |
| company | ❌ | 소속 | 테크스타트업 |
| position | ❌ | 직함 | CEO |
| email | ✅ | 이메일 | kim@example.com |
| phone | ❌ | 전화번호 | 010-1234-5678 |
| contactFrequencyDays | ❌ | 연락 주기(일) | 30 |
| birthday | ❌ | 생일 (YYYY-MM-DD) | 1990-05-15 |
| birthdayType | ❌ | 생일 타입 (solar/lunar) | solar |
| notes | ❌ | 메모 | 신규 프로젝트 논의 |

### CSV 파일 예시

```csv
name,company,position,email,phone,contactFrequencyDays,birthday,birthdayType,notes
김철수,테크스타트업,CEO,kim@techstartup.com,010-1234-5678,30,1990-05-15,solar,신규 프로젝트 논의 필요
이영희,디자인스튜디오,디자인 디렉터,lee@designstudio.com,010-2345-6789,30,1988-03-20,solar,포트폴리오 리뷰 예정
```

## 사용 방법

1. 대시보드 상단의 **"📄 CSV 업로드"** 버튼을 클릭합니다.
2. CSV 파일을 선택합니다.
3. 미리보기에서 데이터를 확인합니다.
4. **"업로드"** 버튼을 클릭하여 Supabase에 저장합니다.

## 주의사항

- `name`과 `email`은 필수 필드입니다.
- 중복된 이메일이 있는 경우 Supabase의 제약 조건에 따라 오류가 발생할 수 있습니다.
- CSV 파일은 UTF-8 인코딩을 사용해야 합니다.
- 한 번에 많은 데이터를 업로드할 경우 시간이 걸릴 수 있습니다.



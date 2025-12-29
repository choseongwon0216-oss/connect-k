# 카카오톡 대화 분석 API 사용 가이드

## 설정 방법

### 1. OpenAI API 키 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

OpenAI API 키는 [OpenAI Platform](https://platform.openai.com/api-keys)에서 발급받을 수 있습니다.

## API 엔드포인트

### POST `/api/analyze`

카카오톡 대화 내용을 분석하여 약속 정보를 추출합니다.

#### 요청 형식

```json
{
  "text": "카카오톡 대화 내용"
}
```

#### 응답 형식

```json
{
  "약속날짜": "2024-01-20",
  "약속장소": "강남역 스타벅스",
  "요약내용": "다음 주 월요일에 강남역에서 만나기로 약속함",
  "상대방이름": "홍길동"
}
```

#### 예시 요청 (cURL)

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "홍길동: 안녕하세요!\n나: 안녕하세요. 다음 주 월요일 오후 2시에 강남역 스타벅스에서 만날까요?\n홍길동: 네 좋아요!"
  }'
```

#### 예시 요청 (JavaScript)

```javascript
const response = await fetch('/api/analyze', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: `홍길동: 안녕하세요!
나: 안녕하세요. 다음 주 월요일 오후 2시에 강남역 스타벅스에서 만날까요?
홍길동: 네 좋아요!`,
  }),
});

const data = await response.json();
console.log(data);
```

## 응답 필드 설명

- **약속날짜**: YYYY-MM-DD 형식의 날짜 (약속이 없으면 `null`)
- **약속장소**: 약속 장소 (약속이 없으면 `null`)
- **요약내용**: 대화 내용 요약
- **상대방이름**: 상대방 이름 (추정 가능한 경우)

## 에러 처리

### 400 Bad Request
- `text` 필드가 없거나 잘못된 형식인 경우

### 500 Internal Server Error
- OpenAI API 키가 설정되지 않은 경우
- OpenAI API 호출 실패
- 서버 내부 오류

## 사용 모델

- **모델**: `gpt-4o-mini`
- **시스템 프롬프트**: "너는 한국어 카카오톡 대화 분석 전문가야"
- **응답 형식**: JSON Object



-- Supabase contacts 테이블 생성 스키마
-- Supabase 대시보드의 SQL Editor에서 실행하세요

CREATE TABLE IF NOT EXISTS contacts (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  position VARCHAR(255),
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  last_contact_date DATE DEFAULT CURRENT_DATE,
  next_contact_date DATE NOT NULL,
  contact_frequency_days INTEGER DEFAULT 30,
  birthday DATE,
  birthday_type VARCHAR(10) CHECK (birthday_type IN ('solar', 'lunar')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성 (성능 최적화)
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);
CREATE INDEX IF NOT EXISTS idx_contacts_next_contact_date ON contacts(next_contact_date);
CREATE INDEX IF NOT EXISTS idx_contacts_name ON contacts(name);

-- RLS (Row Level Security) 정책 설정
-- 모든 사용자가 읽기/쓰기 가능하도록 설정 (필요에 따라 수정)
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations for authenticated users"
  ON contacts
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- 또는 익명 사용자도 허용하려면:
-- CREATE POLICY "Allow all operations"
--   ON contacts
--   FOR ALL
--   USING (true)
--   WITH CHECK (true);

-- interaction_logs 테이블 생성 (대화 기록 저장)
CREATE TABLE IF NOT EXISTS interaction_logs (
  id BIGSERIAL PRIMARY KEY,
  contact_id BIGINT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  summary TEXT NOT NULL,
  appointment_date DATE,
  appointment_location VARCHAR(255),
  chat_content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_interaction_logs_contact_id ON interaction_logs(contact_id);
CREATE INDEX IF NOT EXISTS idx_interaction_logs_created_at ON interaction_logs(created_at);

-- RLS 정책 설정
ALTER TABLE interaction_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations for interaction_logs"
  ON interaction_logs
  FOR ALL
  USING (true)
  WITH CHECK (true);


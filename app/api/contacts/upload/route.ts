import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase';
import type { Contact } from '../../../types';

interface CsvRow {
  name?: string;
  company?: string;
  position?: string;
  email?: string;
  phone?: string;
  contactFrequencyDays?: string;
  birthday?: string;
  birthdayType?: 'solar' | 'lunar' | string;
  notes?: string;
}

function parseCsvRow(row: CsvRow): Omit<Contact, 'id' | 'lastContactDate' | 'nextContactDate'> | null {
  // 필수 필드 검증
  if (!row.name || !row.email) {
    return null;
  }

  const now = new Date();
  const contactFrequencyDays = parseInt(row.contactFrequencyDays || '30', 10) || 30;
  const nextDate = new Date(now);
  nextDate.setDate(now.getDate() + contactFrequencyDays);

  return {
    name: row.name.trim(),
    company: row.company?.trim() || '',
    position: row.position?.trim() || '',
    email: row.email.trim(),
    phone: row.phone?.trim() || '',
    contactFrequencyDays: contactFrequencyDays,
    birthday: row.birthday?.trim() || undefined,
    birthdayType: (row.birthdayType === 'solar' || row.birthdayType === 'lunar') 
      ? row.birthdayType 
      : undefined,
    notes: row.notes?.trim() || undefined,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contacts: csvRows } = body as { contacts: CsvRow[] };

    if (!Array.isArray(csvRows)) {
      return NextResponse.json(
        { error: '잘못된 데이터 형식입니다.' },
        { status: 400 },
      );
    }

    // CSV 데이터 파싱 및 검증
    const validContacts: Omit<Contact, 'id' | 'lastContactDate' | 'nextContactDate'>[] = [];
    const errors: string[] = [];

    csvRows.forEach((row, index) => {
      const parsed = parseCsvRow(row);
      if (parsed) {
        validContacts.push(parsed);
      } else {
        errors.push(`행 ${index + 2}: 필수 필드(name, email)가 누락되었습니다.`);
      }
    });

    if (validContacts.length === 0) {
      return NextResponse.json(
        { error: '유효한 데이터가 없습니다.', errors },
        { status: 400 },
      );
    }

    // Supabase에 데이터 저장
    const now = new Date().toISOString().split('T')[0];
    const contactsToInsert = validContacts.map((contact) => {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + (contact.contactFrequencyDays || 30));
      const nextContactDate = nextDate.toISOString().split('T')[0];

      return {
        name: contact.name,
        company: contact.company,
        position: contact.position,
        email: contact.email,
        phone: contact.phone,
        last_contact_date: now,
        next_contact_date: nextContactDate,
        contact_frequency_days: contact.contactFrequencyDays || 30,
        birthday: contact.birthday || null,
        birthday_type: contact.birthdayType || null,
        notes: contact.notes || null,
      };
    });

    const { data, error: insertError } = await supabase
      .from('contacts')
      .insert(contactsToInsert)
      .select();

    if (insertError) {
      console.error('Supabase insert error:', insertError);
      return NextResponse.json(
        { error: '데이터 저장 중 오류가 발생했습니다.', details: insertError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      count: data?.length || 0,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}



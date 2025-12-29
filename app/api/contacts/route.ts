import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';
import type { Contact } from '../../types';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase query error:', error);
      return NextResponse.json(
        { error: '데이터 조회 중 오류가 발생했습니다.', details: error.message },
        { status: 500 },
      );
    }

    // Supabase 데이터를 Contact 타입으로 변환
    const contacts: Contact[] = (data || []).map((row: any) => ({
      id: row.id.toString(),
      name: row.name,
      company: row.company || '',
      position: row.position || '',
      email: row.email,
      phone: row.phone || '',
      lastContactDate: row.last_contact_date || new Date().toISOString().split('T')[0],
      nextContactDate: row.next_contact_date || new Date().toISOString().split('T')[0],
      contactFrequencyDays: row.contact_frequency_days || 30,
      birthday: row.birthday || undefined,
      birthdayType: row.birthday_type || undefined,
      notes: row.notes || undefined,
    }));

    return NextResponse.json({ contacts });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}



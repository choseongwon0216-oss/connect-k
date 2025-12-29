import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase';
import type { Contact } from '../../../types';

export async function POST(request: NextRequest) {
  try {
    // Supabase 연결 확인
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.error('Supabase 환경 변수가 설정되지 않았습니다.');
      return NextResponse.json(
        { error: '서버 설정 오류: Supabase 환경 변수가 없습니다.' },
        { status: 500 },
      );
    }

    const body = await request.json();
    const {
      name,
      company,
      position,
      email,
      phone,
      contactFrequencyDays,
      birthday,
      birthdayType,
      notes,
    } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: '이름과 이메일은 필수 필드입니다.' },
        { status: 400 },
      );
    }

    const now = new Date().toISOString().split('T')[0];
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + (contactFrequencyDays || 30));
    const nextContactDate = nextDate.toISOString().split('T')[0];

    // Supabase에 데이터 저장
    const { data, error: insertError } = await supabase
      .from('contacts')
      .insert({
        name,
        company: company || null,
        position: position || null,
        email,
        phone: phone || null,
        last_contact_date: now,
        next_contact_date: nextContactDate,
        contact_frequency_days: contactFrequencyDays || 30,
        birthday: birthday || null,
        birthday_type: birthdayType || null,
        notes: notes || null,
      })
      .select()
      .single();

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contacts/create/route.ts:45',message:'Contact insert result',data:{hasError:!!insertError,hasData:!!data,errorMessage:insertError?.message,insertedId:data?.id,insertedIdType:typeof data?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'G'})}).catch(()=>{});
    // #endregion

    if (insertError) {
      console.error('Contact insert error:', insertError);
      return NextResponse.json(
        { error: '인물 추가 중 오류가 발생했습니다.', details: insertError.message },
        { status: 500 },
      );
    }

    // Supabase 데이터를 Contact 타입으로 변환
    // ID는 UUID 또는 숫자일 수 있으므로 그대로 사용
    const contact: Contact = {
      id: typeof data.id === 'string' ? data.id : String(data.id),
      name: data.name,
      company: data.company || '',
      position: data.position || '',
      email: data.email,
      phone: data.phone || '',
      lastContactDate: data.last_contact_date || now,
      nextContactDate: data.next_contact_date || nextContactDate,
      contactFrequencyDays: data.contact_frequency_days || 30,
      birthday: data.birthday || undefined,
      birthdayType: data.birthday_type || undefined,
      notes: data.notes || undefined,
    };

    return NextResponse.json({ contact });
  } catch (error) {
    console.error('Create contact error:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contactId } = body;

    if (!contactId) {
      return NextResponse.json(
        { error: 'contactId는 필수 필드입니다.' },
        { status: 400 },
      );
    }

    const today = new Date().toISOString().split('T')[0];

    // contacts 테이블의 last_contact_date를 오늘 날짜로 업데이트
    const { error: updateError } = await supabase
      .from('contacts')
      .update({ last_contact_date: today })
      .eq('id', parseInt(contactId, 10));

    if (updateError) {
      console.error('Contact update error:', updateError);
      return NextResponse.json(
        { error: '연락 날짜 업데이트 중 오류가 발생했습니다.', details: updateError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: '연락 날짜가 업데이트되었습니다.',
    });
  } catch (error) {
    console.error('Complete contact error:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}


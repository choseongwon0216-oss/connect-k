import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

interface SaveInteractionRequest {
  contactId: string;
  summary: string;
  appointmentDate?: string | null;
  appointmentLocation?: string | null;
  chatContent?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: SaveInteractionRequest = await request.json();
    const { contactId, summary, appointmentDate, appointmentLocation, chatContent } = body;

    if (!contactId || !summary) {
      return NextResponse.json(
        { error: 'contactId와 summary는 필수 필드입니다.' },
        { status: 400 },
      );
    }

    const today = new Date().toISOString().split('T')[0];

    // 1. interaction_logs 테이블에 대화 기록 저장
    const { data: interactionData, error: interactionError } = await supabase
      .from('interaction_logs')
      .insert({
        contact_id: parseInt(contactId, 10),
        summary: summary,
        appointment_date: appointmentDate || null,
        appointment_location: appointmentLocation || null,
        chat_content: chatContent || null,
      })
      .select()
      .single();

    if (interactionError) {
      console.error('Interaction log insert error:', interactionError);
      return NextResponse.json(
        { error: '대화 기록 저장 중 오류가 발생했습니다.', details: interactionError.message },
        { status: 500 },
      );
    }

    // 2. contacts 테이블의 last_contact_date를 오늘 날짜로 업데이트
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
      interaction: interactionData,
      message: '대화 기록이 저장되고 연락 날짜가 업데이트되었습니다.',
    });
  } catch (error) {
    console.error('Save interaction error:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}



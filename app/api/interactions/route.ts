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
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/interactions/route.ts:12',message:'POST /api/interactions called',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  try {
    // Supabase 연결 확인
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/interactions/route.ts:16',message:'Supabase env vars missing',data:{hasUrl:!!process.env.NEXT_PUBLIC_SUPABASE_URL,hasKey:!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      console.error('Supabase 환경 변수가 설정되지 않았습니다.');
      return NextResponse.json(
        { error: '서버 설정 오류: Supabase 환경 변수가 없습니다.' },
        { status: 500 },
      );
    }

    const body: SaveInteractionRequest = await request.json();
    console.log('Save interaction request body:', body);
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/interactions/route.ts:24',message:'Request body parsed',data:{hasContactId:!!body.contactId,hasSummary:!!body.summary,contactIdType:typeof body.contactId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    const { contactId, summary, appointmentDate, appointmentLocation, chatContent } = body;

    if (!contactId) {
      console.error('Missing contactId in request body:', body);
      return NextResponse.json(
        { error: 'contactId는 필수 필드입니다.' },
        { status: 400 },
      );
    }

    if (!summary || summary.trim() === '') {
      console.error('Missing or empty summary in request body:', body);
      return NextResponse.json(
        { error: 'summary는 필수 필드입니다.' },
        { status: 400 },
      );
    }

    // ID를 그대로 사용 (UUID 또는 숫자 모두 처리)
    // Supabase가 자동으로 타입을 처리하므로 변환하지 않음
    const contactIdValue = contactId;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/interactions/route.ts:44',message:'ID value',data:{originalContactId:contactId,contactIdValue,isString:typeof contactIdValue === 'string'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    
    if (!contactIdValue) {
      console.error('Invalid contactId format:', contactId);
      return NextResponse.json(
        { error: '유효하지 않은 contactId 형식입니다.' },
        { status: 400 },
      );
    }

    // contact가 존재하는지 확인
    const { data: existingContact, error: fetchError } = await supabase
      .from('contacts')
      .select('id, name')
      .eq('id', contactIdValue)
      .single();

    if (fetchError || !existingContact) {
      console.error('Contact not found for interaction:', {
        contactId: contactIdValue,
        error: fetchError,
      });
      return NextResponse.json(
        { error: '해당 ID의 인물을 찾을 수 없습니다. 먼저 인물을 추가해주세요.' },
        { status: 404 },
      );
    }

    console.log(`Saving interaction for contact ${contactIdValue} (${existingContact.name})`);

    const today = new Date().toISOString().split('T')[0];

    // 1. interaction_logs 테이블에 대화 기록 저장
    const { data: interactionData, error: interactionError } = await supabase
      .from('interaction_logs')
      .insert({
        contact_id: contactIdValue,
        summary: summary.trim(),
        appointment_date: appointmentDate || null,
        appointment_location: appointmentLocation || null,
        chat_content: chatContent || null,
      })
      .select()
      .single();

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/interactions/route.ts:76',message:'Interaction log insert result',data:{hasError:!!interactionError,hasData:!!interactionData,errorMessage:interactionError?.message,errorCode:interactionError?.code},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    if (interactionError) {
      console.error('Interaction log insert error:', {
        message: interactionError.message,
        details: interactionError.details,
        hint: interactionError.hint,
        code: interactionError.code,
        contactId: contactIdValue,
      });
      return NextResponse.json(
        { 
          error: '대화 기록 저장 중 오류가 발생했습니다.', 
          details: interactionError.message 
        },
        { status: 500 },
      );
    }

    console.log('Interaction log saved successfully:', interactionData);

    // 2. contacts 테이블의 last_contact_date를 오늘 날짜로 업데이트
    const { error: updateError } = await supabase
      .from('contacts')
      .update({ last_contact_date: today })
      .eq('id', contactIdValue);

    if (updateError) {
      console.error('Contact update error:', {
        message: updateError.message,
        details: updateError.details,
        hint: updateError.hint,
        code: updateError.code,
        contactId: contactIdValue,
      });
      return NextResponse.json(
        { 
          error: '연락 날짜 업데이트 중 오류가 발생했습니다.', 
          details: updateError.message 
        },
        { status: 500 },
      );
    }

    console.log('Contact last_contact_date updated successfully');

    return NextResponse.json({
      success: true,
      interaction: interactionData,
      message: '대화 기록이 저장되고 연락 날짜가 업데이트되었습니다.',
    });
  } catch (error) {
    console.error('Save interaction error:', {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      { 
        error: '서버 오류가 발생했습니다.', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 },
    );
  }
}



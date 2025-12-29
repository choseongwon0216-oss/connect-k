import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase';

export async function POST(request: NextRequest) {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:4',message:'POST /api/contact/complete called',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  try {
    // Supabase 연결 확인
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:8',message:'Supabase env vars missing',data:{hasUrl:!!process.env.NEXT_PUBLIC_SUPABASE_URL,hasKey:!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      console.error('Supabase 환경 변수가 설정되지 않았습니다.');
      return NextResponse.json(
        { error: '서버 설정 오류: Supabase 환경 변수가 없습니다.' },
        { status: 500 },
      );
    }

    const body = await request.json();
    console.log('Complete request body:', body);
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:16',message:'Request body parsed',data:{body,hasContactId:!!body.contactId,contactIdType:typeof body.contactId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    const { contactId } = body;

    if (!contactId) {
      console.error('Missing contactId in request body:', body);
      return NextResponse.json(
        { error: 'contactId는 필수 필드입니다.' },
        { status: 400 },
      );
    }

    // ID를 그대로 사용 (UUID 또는 숫자 모두 처리)
    // Supabase가 자동으로 타입을 처리하므로 변환하지 않음
    const contactIdValue = contactId;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:28',message:'ID value',data:{originalContactId:contactId,contactIdValue,isString:typeof contactIdValue === 'string'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    
    if (!contactIdValue) {
      console.error('Invalid contactId format:', contactId);
      return NextResponse.json(
        { error: '유효하지 않은 contactId 형식입니다.' },
        { status: 400 },
      );
    }

    // 오늘 날짜를 YYYY-MM-DD 형식으로 생성
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

    console.log(`Updating contact ${contactIdValue} with last_contact_date: ${todayString}`);

    // 먼저 해당 contact가 존재하는지 확인
    const { data: existingContact, error: fetchError } = await supabase
      .from('contacts')
      .select('id, name')
      .eq('id', contactIdValue)
      .single();

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:44',message:'Contact fetch result',data:{hasError:!!fetchError,hasData:!!existingContact,errorMessage:fetchError?.message,contactId:contactIdValue},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    if (fetchError || !existingContact) {
      console.error('Contact not found:', {
        contactId: contactIdValue,
        error: fetchError,
      });
      return NextResponse.json(
        { error: '해당 ID의 인물을 찾을 수 없습니다.' },
        { status: 404 },
      );
    }

    // Supabase의 contacts 테이블에서 해당 ID의 last_contact_date를 오늘 날짜로 업데이트
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:61',message:'Before Supabase update',data:{contactId:contactIdValue,todayString},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    const { data, error: updateError } = await supabase
      .from('contacts')
      .update({ last_contact_date: todayString })
      .eq('id', contactIdValue)
      .select();

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:62',message:'Supabase update result',data:{hasError:!!updateError,hasData:!!data,dataLength:data?.length,errorMessage:updateError?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    if (updateError) {
      console.error('Supabase update error:', {
        message: updateError.message,
        details: updateError.details,
        hint: updateError.hint,
        code: updateError.code,
      });
      return NextResponse.json(
        { 
          error: '연락 날짜 업데이트 중 오류가 발생했습니다.', 
          details: updateError.message 
        },
        { status: 500 },
      );
    }

    if (!data || data.length === 0) {
      console.error(`No contact found with id: ${contactIdValue}`);
      return NextResponse.json(
        { error: '해당 ID의 인물을 찾을 수 없습니다.' },
        { status: 404 },
      );
    }

    console.log(`Successfully updated contact ${contactIdValue}`);
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:92',message:'Update success',data:{contactId:contactIdValue,updatedData:data[0]},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    return NextResponse.json({
      success: true,
      message: '연락 날짜가 업데이트되었습니다.',
      data: data[0],
    });
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/complete/route.ts:99',message:'Exception caught',data:{errorMessage:error instanceof Error ? error.message : 'Unknown error',errorStack:error instanceof Error ? error.stack : undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    console.error('Complete contact error:', {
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


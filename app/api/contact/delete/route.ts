import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase';

export async function DELETE(request: NextRequest) {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:4',message:'DELETE /api/contact/delete called',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  try {
    // Supabase 연결 확인
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:8',message:'Supabase env vars missing',data:{hasUrl:!!process.env.NEXT_PUBLIC_SUPABASE_URL,hasKey:!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      console.error('Supabase 환경 변수가 설정되지 않았습니다.');
      return NextResponse.json(
        { error: '서버 설정 오류: Supabase 환경 변수가 없습니다.' },
        { status: 500 },
      );
    }

    const body = await request.json();
    console.log('Delete request body:', body);
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:16',message:'Request body parsed',data:{body,hasId:!!body.id,hasContactId:!!body.contactId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    const { id, contactId: bodyContactId } = body; // id 또는 contactId 모두 처리

    const targetId = id || bodyContactId;
    if (!targetId) {
      console.error('Missing id/contactId in request body:', body);
      return NextResponse.json(
        { error: 'id 또는 contactId는 필수 필드입니다.' },
        { status: 400 },
      );
    }

    // ID를 그대로 사용 (UUID 또는 숫자 모두 처리)
    // Supabase가 자동으로 타입을 처리하므로 변환하지 않음
    const contactIdValue = targetId;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:29',message:'ID value',data:{targetId,contactIdValue,isString:typeof contactIdValue === 'string'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    
    if (!contactIdValue) {
      console.error('Invalid id format:', targetId);
      return NextResponse.json(
        { error: '유효하지 않은 ID 형식입니다.' },
        { status: 400 },
      );
    }

    console.log(`Deleting contact with id: ${contactIdValue}`);

    // 먼저 해당 contact가 존재하는지 확인
    const { data: contactData, error: fetchError } = await supabase
      .from('contacts')
      .select('id, name')
      .eq('id', contactIdValue)
      .single();

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:41',message:'Contact fetch result',data:{hasError:!!fetchError,hasData:!!contactData,errorMessage:fetchError?.message,contactId:contactIdValue},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    if (fetchError || !contactData) {
      console.error('Contact not found:', {
        contactId: contactIdValue,
        error: fetchError,
      });
      return NextResponse.json(
        { error: '해당 ID의 인물을 찾을 수 없습니다.' },
        { status: 404 },
      );
    }

    // interaction_logs는 ON DELETE CASCADE로 자동 삭제되지만,
    // 명시적으로 확인하고 로그를 남기기 위해 조회
    const { data: interactionLogs, error: logsError } = await supabase
      .from('interaction_logs')
      .select('id')
      .eq('contact_id', contactIdValue);

    if (logsError) {
      console.warn('Error fetching interaction_logs (will be cascade deleted):', logsError);
    } else {
      console.log(`Found ${interactionLogs?.length || 0} interaction logs that will be cascade deleted`);
    }

    // contacts 테이블에서 삭제
    // ON DELETE CASCADE로 인해 관련된 interaction_logs도 자동 삭제됨
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:71',message:'Before Supabase delete',data:{contactId:contactIdValue},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const { error: deleteError } = await supabase
      .from('contacts')
      .delete()
      .eq('id', contactIdValue);

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:73',message:'Supabase delete result',data:{hasError:!!deleteError,errorMessage:deleteError?.message,errorCode:deleteError?.code},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    if (deleteError) {
      console.error('Supabase delete error:', {
        message: deleteError.message,
        details: deleteError.details,
        hint: deleteError.hint,
        code: deleteError.code,
      });
      return NextResponse.json(
        { 
          error: '인물 삭제 중 오류가 발생했습니다.', 
          details: deleteError.message 
        },
        { status: 500 },
      );
    }

    console.log(`Successfully deleted contact ${contactIdValue} (${contactData.name})`);
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:94',message:'Delete success',data:{contactId:contactIdValue,contactName:contactData.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    return NextResponse.json({
      success: true,
      message: '인물이 삭제되었습니다.',
      deletedContact: {
        id: contactIdValue,
        name: contactData.name,
      },
    });
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contact/delete/route.ts:104',message:'Exception caught',data:{errorMessage:error instanceof Error ? error.message : 'Unknown error',errorStack:error instanceof Error ? error.stack : undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    console.error('Delete contact error:', {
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


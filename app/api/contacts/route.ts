import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';
import type { Contact } from '../../types';

export async function GET() {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contacts/route.ts:5',message:'GET /api/contacts called',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
  // #endregion
  try {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false });

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contacts/route.ts:7',message:'Supabase query result',data:{hasError:!!error,hasData:!!data,dataLength:data?.length,errorMessage:error?.message,firstContactId:data?.[0]?.id,firstContactIdType:typeof data?.[0]?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
    // #endregion

    if (error) {
      console.error('Supabase query error:', error);
      return NextResponse.json(
        { error: '데이터 조회 중 오류가 발생했습니다.', details: error.message },
        { status: 500 },
      );
    }

    // Supabase 데이터를 Contact 타입으로 변환
    const contacts: Contact[] = (data || []).map((row: any) => {
      // ID가 UUID인 경우 문자열 그대로 사용, 숫자인 경우 문자열로 변환
      const contactId = typeof row.id === 'string' ? row.id : String(row.id);
      
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/b64ac1ee-f156-4fa1-9696-be4d22aa4814',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/contacts/route.ts:21',message:'Contact ID mapping',data:{originalId:row.id,idType:typeof row.id,contactId,isUUID:typeof row.id === 'string' && row.id.length > 10},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
      // #endregion
      
      return {
        id: contactId,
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
      };
    });

    return NextResponse.json({ contacts });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}



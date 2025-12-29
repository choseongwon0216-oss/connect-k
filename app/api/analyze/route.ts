import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface AnalyzeRequest {
  text: string;
}

interface AnalyzeResponse {
  약속날짜: string; // YYYY-MM-DD 형식
  약속장소: string;
  요약내용: string;
  상대방이름: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: AnalyzeRequest = await request.json();
    const { text } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'text 필드가 필요합니다.' },
        { status: 400 },
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY 환경 변수가 설정되지 않았습니다.' },
        { status: 500 },
      );
    }

    const systemPrompt = '너는 한국어 카카오톡 대화 분석 전문가야';

    const userPrompt = `다음 카카오톡 대화 내용을 분석해서 JSON 형태로 추출해줘.

대화 내용:
${text}

다음 형식의 JSON으로 응답해줘:
{
  "약속날짜": "YYYY-MM-DD 형식의 날짜 (약속이 없으면 null)",
  "약속장소": "약속 장소 (약속이 없으면 null)",
  "요약내용": "대화 내용 요약",
  "상대방이름": "상대방 이름 (추정 가능한 경우)"
}

반드시 유효한 JSON 형식으로만 응답하고, 다른 설명은 포함하지 마세요.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const responseContent = completion.choices[0]?.message?.content;

    if (!responseContent) {
      return NextResponse.json(
        { error: 'AI 응답을 받지 못했습니다.' },
        { status: 500 },
      );
    }

    // JSON 파싱
    let parsedResponse: AnalyzeResponse;
    try {
      parsedResponse = JSON.parse(responseContent);
    } catch (parseError) {
      console.error('JSON 파싱 오류:', parseError);
      return NextResponse.json(
        { error: 'AI 응답 파싱에 실패했습니다.', rawResponse: responseContent },
        { status: 500 },
      );
    }

    return NextResponse.json(parsedResponse);
  } catch (error) {
    console.error('분석 오류:', error);
    
    if (error instanceof OpenAI.APIError) {
      return NextResponse.json(
        { 
          error: 'OpenAI API 오류가 발생했습니다.', 
          details: error.message 
        },
        { status: error.status || 500 },
      );
    }

    return NextResponse.json(
      { 
        error: '서버 오류가 발생했습니다.', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 },
    );
  }
}



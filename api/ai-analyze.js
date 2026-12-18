// Vercel 서버리스 함수: 브라우저에 Gemini API 키를 노출하지 않고
// 서버 환경변수(GEMINI_API_KEY)로만 AI 연구 분석을 수행합니다.

const FIREBASE_WEB_API_KEY = process.env.FIREBASE_WEB_API_KEY || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = 'gemini-2.5-flash';

/**
 * 클라이언트가 보낸 Firebase ID 토큰을 Firebase Auth REST API로 검증합니다.
 */
async function verifyFirebaseIdToken(idToken) {
  if (!idToken || !FIREBASE_WEB_API_KEY) {
    return null;
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_WEB_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const user = data?.users?.[0];
  if (!user || !user.email) {
    return null;
  }

  return {
    uid: user.localId,
    email: user.email,
    emailVerified: Boolean(user.emailVerified),
  };
}

export default async function handler(req, res) {
  // GET 요청: API 키 값은 절대 노출하지 않고 서버 설정 완료 여부만 알려줍니다.
  if (req.method === 'GET') {
    return res.status(200).json({
      configured: Boolean(GEMINI_API_KEY),
      tokenVerificationEnabled: Boolean(FIREBASE_WEB_API_KEY),
      model: GEMINI_MODEL,
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: '허용되지 않은 요청 방식입니다.' });
  }

  if (!GEMINI_API_KEY) {
    return res.status(503).json({
      error:
        'Vercel 서버 환경변수에 GEMINI_API_KEY가 아직 등록되지 않았습니다. Vercel Dashboard > Settings > Environment Variables에 등록해 주세요.',
    });
  }

  // Firebase 로그인 토큰 확인
  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (!idToken) {
    return res.status(401).json({
      error: '인증된 연구실 사용자만 AI 연구 분석 기능을 사용할 수 있습니다.',
    });
  }

  if (FIREBASE_WEB_API_KEY) {
    const verifiedUser = await verifyFirebaseIdToken(idToken);
    if (!verifiedUser) {
      return res.status(401).json({
        error: '로그인 인증이 만료되었거나 유효하지 않습니다. 다시 로그인해 주세요.',
      });
    }
  }

  try {
    const {
      focusTopicTitle = '전체 연구실 통합 분석',
      topics = [],
      researchItems = [],
      contentIdeas = [],
      existingTasks = [],
    } = req.body || {};

    const promptText = `
당신은 인문학·영문학 연구실의 전문 AI 연구 비서입니다.
아래 연구실 데이터베이스에 축적된 [연구 주제], [연구 자료], [논문·콘텐츠 초고], [기존 후속 업무]를 분석하여,
현재 연구 진행 상황을 체계적으로 진단하고 구체적인 후속 연구 업무를 도출해 주세요.

[분석 대상 주제]
${focusTopicTitle}

[연구 주제 및 논문 작성 현황]
${JSON.stringify(topics.slice(0, 12), null, 2)}

[축적된 연구 자료 요약]
${JSON.stringify(researchItems.slice(0, 20), null, 2)}

[연구 아이디어 및 논문 초고 기록]
${JSON.stringify(contentIdeas.slice(0, 20), null, 2)}

[현재 등록된 후속 업무]
${JSON.stringify(existingTasks.slice(0, 20), null, 2)}

반드시 아래 JSON 형식으로만 한국어로 응답하세요 (마크다운 코드블록 없이 순수 JSON만 출력):
{
  "overallProgressSummary": "현재 연구 진행 상황과 강점/병목 구간을 3~4문장으로 체계적으로 요약",
  "keyInsights": [
    "연구 자료와 아이디어를 연결했을 때 발견되는 핵심 인사이트 또는 보완 포인트 1",
    "인사이트 2",
    "인사이트 3"
  ],
  "suggestedTasks": [
    {
      "title": "바로 실행 가능한 구체적 후속 연구 업무 제목 (15~35자)",
      "priority": "높음 | 보통 | 낮음 중 하나",
      "topicTitle": "관련 연구 주제 제목 또는 일반 연구",
      "reason": "이 업무가 왜 필요한지 1~2문장 설명"
    }
  ]
}
`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      return res.status(502).json({
        error: `AI 분석 서버 응답 오류 (${geminiResponse.status}): 잠시 후 다시 시도해 주세요.`,
        detail: errText.slice(0, 200),
      });
    }

    const geminiJson = await geminiResponse.json();
    const rawText =
      geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      parsed = JSON.parse(cleaned);
    }

    return res.status(200).json({
      overallProgressSummary:
        parsed.overallProgressSummary || '분석 결과를 생성했습니다.',
      keyInsights: Array.isArray(parsed.keyInsights) ? parsed.keyInsights : [],
      suggestedTasks: Array.isArray(parsed.suggestedTasks)
        ? parsed.suggestedTasks
        : [],
      analyzedAt: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({
      error: 'AI 분석 처리 중 오류가 발생했습니다.',
      detail: error?.message || '',
    });
  }
}

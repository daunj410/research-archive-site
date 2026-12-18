// 관리자 브라우저의 localStorage에만 Gemini API 키를 안전하게 저장하고,
// gemini-3.5-flash-lite 모델을 직접 호출해 논문·콘텐츠 초고를 생성하는 서비스입니다.

const STORAGE_KEY = 'my_research_lab_gemini_api_key';
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

// 프롬프트 프리셋 목록 (원하는 글 형식을 한 번에 고를 수 있습니다)
export const AI_PROMPT_PRESETS = [
  {
    id: 'lecture',
    label: '강의안 요약',
    defaultFormat: '교양 특강 원고',
    description: '수업·특강에서 학생들에게 설명하기 좋은 도입부와 핵심 3가지 정리',
    instruction:
      '영문학 교수 또는 강사가 학생들에게 20~30분간 설명하기 좋은 강의안 요약 초고를 작성해 주세요. 도입 질문, 핵심 개념 3가지, 토론 질문을 포함하세요.',
  },
  {
    id: 'abstract',
    label: '학술 초록 초안',
    defaultFormat: '에세이 초고',
    description: '학술지 투고 및 학회 발표용 논문의 문제의식·방법론·결론 초안',
    instruction:
      '학술 논문 또는 학회 발표 신청서용 초록 초안을 격식 있는 학술 문체로 작성해 주세요. 연구 배경, 핵심 논지, 분석 방법, 기대 의의를 포함하세요.',
  },
  {
    id: 'cardnews',
    label: 'SNS 카드뉴스 아이디어',
    defaultFormat: '블로그 연재',
    description: '대중 독자가 흥미를 느낄 수 있는 5~6장 분량의 짧은 스토리보드',
    instruction:
      '일반 독자도 쉽게 공감할 수 있는 5장 분량의 SNS 카드뉴스·뉴스레터 초안을 작성해 주세요. 각 장의 제목과 짧은 본문을 구분해 주세요.',
  },
];

/**
 * localStorage에서 저장된 Gemini API 키를 읽어옵니다.
 */
export function getStoredGeminiKey() {
  try {
    return (window.localStorage.getItem(STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

/**
 * Gemini API 키를 브라우저의 localStorage에만 저장합니다.
 */
export function saveGeminiKey(apiKey) {
  const cleaned = (apiKey || '').trim();
  if (!cleaned) {
    throw new Error('API 키를 입력해 주세요.');
  }
  window.localStorage.setItem(STORAGE_KEY, cleaned);
  return cleaned;
}

/**
 * localStorage에 저장된 Gemini API 키를 삭제합니다.
 */
export function clearGeminiKey() {
  window.localStorage.removeItem(STORAGE_KEY);
}

/**
 * 화면에 API 키를 그대로 노출하지 않도록 앞 6자리와 뒤 4자리만 남기고 마스킹합니다.
 */
export function maskGeminiKey(apiKey) {
  const cleaned = (apiKey || '').trim();
  if (!cleaned) return '';
  if (cleaned.length <= 10) return '••••••••••';
  return `${cleaned.slice(0, 6)}••••••••${cleaned.slice(-4)}`;
}

/**
 * Gemini API 응답 오류 코드를 입문자가 이해하기 쉬운 한국어 메시지로 바꿉니다.
 */
function toFriendlyGeminiError(status, rawMessage = '') {
  const lower = rawMessage.toLowerCase();

  if (status === 400 || status === 401 || status === 403 || lower.includes('api key')) {
    return 'Gemini API 키가 올바르지 않거나 사용 권한이 없습니다. Google AI Studio에서 발급받은 키를 다시 확인해 주세요.';
  }
  if (status === 429 || lower.includes('quota') || lower.includes('rate limit')) {
    return '무료 API 사용량(할당량)을 잠시 초과했습니다. 1분 정도 기다린 뒤 다시 시도해 주세요.';
  }
  if (status === 404) {
    return `요청한 AI 모델(${GEMINI_MODEL})을 찾지 못했습니다. API 키의 모델 접근 권한을 확인해 주세요.`;
  }
  if (status >= 500) {
    return 'Google Gemini 서버가 일시적으로 혼잡합니다. 잠시 후 다시 시도해 주세요.';
  }
  return 'AI 초고 생성 중 오류가 발생했습니다. 네트워크 연결과 API 키를 확인한 뒤 다시 시도해 주세요.';
}

/**
 * 선택한 프리셋, 연구 주제/자료를 바탕으로 gemini-3.5-flash-lite를 호출해 초고를 생성합니다.
 */
export async function generateContentDraftWithGemini({
  presetId,
  selectedTopic,
  selectedResearch,
  customPrompt,
}) {
  const apiKey = getStoredGeminiKey();
  if (!apiKey) {
    throw new Error(
      '저장된 Gemini API 키가 없습니다. 먼저 위 [Gemini API 키 설정]에서 키를 저장해 주세요.'
    );
  }

  const preset =
    AI_PROMPT_PRESETS.find((item) => item.id === presetId) || AI_PROMPT_PRESETS[0];

  const contextLines = [];
  if (selectedTopic) {
    contextLines.push(
      `[선택한 연구 주제]\n제목: ${selectedTopic.title}\n단계: ${selectedTopic.stage || ''}\n목표: ${selectedTopic.targetVenue || ''}\n요약: ${selectedTopic.summary || ''}`
    );
  }
  if (selectedResearch) {
    contextLines.push(
      `[참고 연구 자료]\n제목: ${selectedResearch.title}\n분류: ${selectedResearch.category || ''}\n요약: ${selectedResearch.summary || ''}\n태그: ${(selectedResearch.tags || []).join(', ')}`
    );
  }
  if (customPrompt && customPrompt.trim()) {
    contextLines.push(`[관리자 추가 요청사항]\n${customPrompt.trim()}`);
  }

  if (contextLines.length === 0) {
    contextLines.push(
      '[참고 주제]\n영문학 고전 또는 현대 문학 작품을 활용한 교양 연구 콘텐츠'
    );
  }

  const promptText = `
당신은 영문학 연구실의 글쓰기·연구 보조 AI입니다.
아래 참고 정보와 작성 지침을 바탕으로 한국어 콘텐츠 초고/아이디어를 작성해 주세요.

[작성 형식 프리셋: ${preset.label}]
${preset.instruction}

${contextLines.join('\n\n')}

반드시 아래 JSON 형식으로만 응답해 주세요 (설명 문구 없이 순수 JSON만 출력):
{
  "title": "매력적이고 명확한 콘텐츠/초고 제목",
  "format": "${preset.defaultFormat}",
  "summary": "핵심 기획 의도를 1~2문장으로 요약",
  "draftContent": "바로 활용할 수 있는 구체적인 초고 본문 (줄바꿈 포함)",
  "tags": ["태그1", "태그2", "태그3"]
}
`;

  let response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
  } catch {
    throw new Error(
      '네트워크 연결에 실패했습니다. 인터넷 연결 상태를 확인한 뒤 다시 시도해 주세요.'
    );
  }

  if (!response.ok) {
    let errorDetail = '';
    try {
      const errJson = await response.json();
      errorDetail = errJson?.error?.message || '';
    } catch {
      errorDetail = '';
    }
    throw new Error(toFriendlyGeminiError(response.status, errorDetail));
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

  if (!rawText.trim()) {
    throw new Error(
      'AI가 빈 응답을 돌려주었습니다. 요청 내용을 조금 더 구체적으로 적고 다시 시도해 주세요.'
    );
  }

  // JSON 파싱이 실패하더라도 사용자가 초고를 잃지 않도록 안전하게 폴백합니다.
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    const parsed = JSON.parse(cleaned);

    return {
      title: (parsed.title || '').trim() || `${preset.label} 초고`,
      format: (parsed.format || '').trim() || preset.defaultFormat,
      status: '초고 작성 중',
      summary:
        (parsed.summary || '').trim() ||
        'AI로 생성된 연구 콘텐츠 초고입니다.',
      draftContent: (parsed.draftContent || '').trim() || rawText.trim(),
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.map((t) => String(t).trim()).filter(Boolean)
        : [],
    };
  } catch {
    return {
      title: `${preset.label} AI 초고`,
      format: preset.defaultFormat,
      status: '초고 작성 중',
      summary: 'AI가 생성한 텍스트 초고입니다. 필요에 맞게 다듬어 저장하세요.',
      draftContent: rawText.trim(),
      tags: [preset.label],
    };
  }
}

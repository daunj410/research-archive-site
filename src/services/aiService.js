import { auth } from '../firebase';

/**
 * Vercel 서버리스 함수(/api/ai-analyze)에 Gemini API 키가 설정되어 있는지 확인합니다.
 * (API 키 자체는 서버에만 존재하며 브라우저로 절대 내려오지 않습니다.)
 */
export async function checkAiServerStatus() {
  try {
    const response = await fetch('/api/ai-analyze', { method: 'GET' });
    if (!response.ok) {
      return { configured: false, reachable: false };
    }
    const data = await response.json();
    return {
      configured: Boolean(data.configured),
      reachable: true,
      model: data.model || 'gemini-2.5-flash',
    };
  } catch {
    return { configured: false, reachable: false };
  }
}

/**
 * 현재 로그인한 사용자의 Firebase 인증 토큰을 담아 서버리스 AI 분석을 요청합니다.
 */
export async function requestAiResearchAnalysis({
  focusTopicTitle,
  topics,
  researchItems,
  contentIdeas,
  existingTasks,
}) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AI 분석을 실행하려면 먼저 Google 계정으로 로그인해 주세요.');
  }

  const idToken = await user.getIdToken();

  const response = await fetch('/api/ai-analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      focusTopicTitle,
      topics: topics.map((t) => ({
        title: t.title,
        stage: t.stage,
        progress: t.progress,
        targetVenue: t.targetVenue,
        dueDate: t.dueDate,
      })),
      researchItems: researchItems.map((r) => ({
        title: r.title,
        category: r.category,
        topicTitle: r.topicTitle || '',
        summary: r.summary,
        tags: r.tags || [],
      })),
      contentIdeas: contentIdeas.map((i) => ({
        title: i.title,
        format: i.format,
        status: i.status,
        topicTitle: i.topicTitle || '',
        summary: i.summary,
        draftContent: (i.draftContent || '').slice(0, 400),
      })),
      existingTasks: existingTasks.map((task) => ({
        title: task.title,
        status: task.status,
        priority: task.priority,
        topicTitle: task.topicTitle || '',
      })),
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || `AI 분석 요청이 실패했습니다. (상태 코드 ${response.status})`
    );
  }

  return data;
}

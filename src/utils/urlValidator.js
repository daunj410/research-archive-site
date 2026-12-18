// 외부 링크가 안전한 https:// 주소인지 검사하는 도우미 함수들입니다.

/**
 * 입력한 주소가 https:// 로 시작하는 올바른 웹 주소인지 확인합니다.
 * http:// 나 javascript: 같은 안전하지 않은 링크를 차단합니다.
 */
export function isValidHttpsUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return false;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

/**
 * 안전성이 확인된 경우에만 깨끗한 주소 문자열을 돌려줍니다.
 * 유효하지 않으면 null을 반환합니다.
 */
export function getSafeExternalUrl(rawUrl) {
  return isValidHttpsUrl(rawUrl) ? rawUrl.trim() : null;
}

/**
 * 쉼표(,)로 구분된 태그 문자열을 깔끔한 배열로 변환합니다.
 * 예: "셰익스피어, 비극, 셰익스피어" -> ["셰익스피어", "비극"]
 */
export function parseTagsInput(tagsText) {
  if (typeof tagsText !== 'string') {
    return [];
  }

  const cleaned = tagsText
    .split(',')
    .map((tag) => tag.trim().replace(/^#+/, ''))
    .filter(Boolean);

  return [...new Set(cleaned)];
}

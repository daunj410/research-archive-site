// ============================================================
// 관리자 구글 계정 설정 파일
// 아래 이메일과 정확히 일치하는 Google 계정으로 로그인했을 때만
// 화면의 작성·수정·삭제 버튼이 열립니다.
// (실제 보안 차단은 Firebase 콘솔의 Firestore 보안 규칙에서도 함께 수행합니다.)
// ============================================================

export const ADMIN_EMAIL = 'daunj410@gmail.com';

// 여러 명의 공동 관리자가 필요할 경우 배열에 이메일을 추가할 수 있습니다.
export const ADMIN_EMAILS = [ADMIN_EMAIL];

/**
 * 현재 로그인한 사용자가 지정된 관리자 이메일인지 대소문자 구분 없이 확인합니다.
 */
export function isAdminUser(user) {
  if (!user || !user.email) {
    return false;
  }

  const normalizedEmail = user.email.trim().toLowerCase();
  return ADMIN_EMAILS.some(
    (allowedEmail) => allowedEmail.trim().toLowerCase() === normalizedEmail
  );
}

// ============================================================
// 사용자별 접근 권한 및 역할(Role) 설정 파일
// - admin: 모든 공개/미공개 자료 열람, 작성·수정·삭제, 멤버 권한 관리, AI 분석
// - member: 공개 자료 + 연구실 미공개(lab) 자료 열람, 본인/공유 업무 및 AI 분석 사용
// - viewer / guest: 공개(public) 자료만 열람 가능
// ============================================================

export const ADMIN_EMAIL = 'daunj410@gmail.com';
export const ADMIN_EMAILS = [ADMIN_EMAIL];

// 자료 및 노트의 공개 범위 옵션
export const VISIBILITY_OPTIONS = [
  {
    value: 'public',
    label: '전체 공개',
    description: '로그인하지 않은 방문자도 열람 가능',
  },
  {
    value: 'lab',
    label: '연구실 멤버 전용 (미공개)',
    description: '관리자가 승인한 연구실 멤버만 열람 가능',
  },
  {
    value: 'private',
    label: '관리자 전용 (비공개)',
    description: '관리자 본인만 열람 가능',
  },
];

// 연구 주제 및 논문 진행 단계 옵션
export const TOPIC_STAGE_OPTIONS = [
  '자료 수집',
  '문헌 분석',
  '초고 작성',
  '투고·심사 중',
  '발표·출판 완료',
];

// 후속 연구 업무 상태 및 우선순위 옵션
export const TASK_STATUS_OPTIONS = ['할 일', '진행 중', '완료'];
export const TASK_PRIORITY_OPTIONS = ['높음', '보통', '낮음'];

/**
 * 현재 로그인한 사용자가 최고 관리자(admin)인지 확인합니다.
 */
export function isAdminUser(user) {
  if (!user || !user.email) return false;
  const normalized = user.email.trim().toLowerCase();
  return ADMIN_EMAILS.some(
    (email) => email.trim().toLowerCase() === normalized
  );
}

/**
 * Firestore의 labMembers 목록과 비교해 현재 사용자의 실제 역할을 계산합니다.
 * 반환값: 'admin' | 'member' | 'viewer' | 'guest'
 */
export function resolveUserRole(user, labMembers = []) {
  if (!user || !user.email) return 'guest';
  if (isAdminUser(user)) return 'admin';

  const normalizedEmail = user.email.trim().toLowerCase();
  const matchedMember = labMembers.find(
    (member) => (member.email || '').trim().toLowerCase() === normalizedEmail
  );

  if (!matchedMember) return 'viewer';
  return matchedMember.role === 'admin' ? 'admin' : 'member';
}

/**
 * 특정 자료(visibility)를 현재 역할(role)이 열람할 수 있는지 판별합니다.
 */
export function canViewItem(visibility = 'public', userRole = 'guest') {
  if (userRole === 'admin') return true;
  if (visibility === 'private') return false;
  if (visibility === 'lab') return userRole === 'member';
  return true;
}

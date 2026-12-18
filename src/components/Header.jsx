import {
  BookOpen,
  Eye,
  Feather,
  LogIn,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

// 상단 헤더: 사이트 제목, Google 로그인/로그아웃, 관리자 권한 상태 표시, 탭 이동을 담당합니다.
export default function Header({
  activeTab,
  onTabChange,
  currentUser,
  isAdmin,
  authLoading,
  isAuthBusy,
  onGoogleLogin,
  onLogout,
  researchCount,
  ideaCount,
}) {
  return (
    <header className="border-b border-stone-200 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
      {/* 현재 권한 상태를 색상과 문구로 명확히 보여 주는 상단 상태 띠 */}
      <div
        className={`border-b px-4 py-2 text-xs sm:text-sm transition-colors ${
          isAdmin
            ? 'bg-amber-50 border-amber-200 text-amber-950'
            : currentUser
              ? 'bg-sky-50 border-sky-200 text-sky-950'
              : 'bg-emerald-50/80 border-emerald-200/80 text-emerald-950'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            {isAdmin ? (
              <>
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong className="font-semibold">관리자 인증 완료</strong> (
                  {currentUser.email}) — 작성·수정·삭제 버튼이 활성화되었습니다.
                </span>
              </>
            ) : currentUser ? (
              <>
                <UserCheck className="w-4 h-4 text-sky-700 shrink-0" />
                <span>
                  <strong className="font-semibold">
                    방문자 계정 로그인 중
                  </strong>{' '}
                  ({currentUser.email}) — 공개 열람 전용이며 편집은 지정된 관리자만
                  가능합니다.
                </span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  <strong className="font-semibold">방문자 공개 열람 모드</strong>{' '}
                  — 누구나 공개 자료를 볼 수 있습니다. 관리자는 Google 로그인 후
                  편집하세요.
                </span>
              </>
            )}
          </div>

          <span className="text-[11px] sm:text-xs opacity-75">
            Firebase Auth · Firestore 실시간 연동
          </span>
        </div>
      </div>

      {/* 메인 네비게이션 및 Google 로그인/로그아웃 영역 */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* 사이트 로고 및 제목 */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-100 flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-stone-500">
                Personal Literary Archive
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                나만의 연구 아카이브 &amp; 콘텐츠 노트
              </h1>
            </div>
          </div>

          {/* Google 로그인 / 로그인 사용자 정보 영역 */}
          <div className="flex items-center gap-2.5 self-start md:self-auto">
            {authLoading ? (
              <span className="px-3.5 py-2 rounded-xl bg-stone-100 text-stone-500 text-xs font-medium">
                로그인 상태 확인 중...
              </span>
            ) : currentUser ? (
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || '사용자 프로필'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full border border-stone-200"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                    {(currentUser.email || 'U')[0].toUpperCase()}
                  </div>
                )}

                <div className="text-left leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900">
                      {currentUser.displayName || 'Google 사용자'}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                        isAdmin
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {isAdmin ? '관리자' : '열람 전용'}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    {currentUser.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onLogout}
                  disabled={isAuthBusy}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  로그아웃
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onGoogleLogin}
                disabled={isAuthBusy}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xs cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                {isAuthBusy ? 'Google 로그인 중...' : 'Google 로그인 (관리자)'}
              </button>
            )}
          </div>
        </div>

        {/* 연구 자료 / 콘텐츠 아이디어 탭 전환 */}
        <nav
          className="mt-5 flex items-center gap-2 border-t border-stone-100 pt-3"
          aria-label="주요 메뉴"
        >
          <button
            type="button"
            onClick={() => onTabChange('research')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'research'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>연구 자료 아카이브</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                activeTab === 'research'
                  ? 'bg-white/20 text-white'
                  : 'bg-stone-200 text-stone-700'
              }`}
            >
              {researchCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'ideas'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
            }`}
          >
            <Feather className="w-4 h-4" />
            <span>콘텐츠 초고 &amp; 아이디어</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                activeTab === 'ideas'
                  ? 'bg-white/20 text-white'
                  : 'bg-stone-200 text-stone-700'
              }`}
            >
              {ideaCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

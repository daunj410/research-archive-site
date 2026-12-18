import {
  BookOpen,
  CheckSquare,
  Eye,
  Feather,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShieldCheck,
  ShieldPlus,
  UserCheck,
  Users,
} from 'lucide-react';

// 상단 헤더: 사이트 제목, Google 로그인/로그아웃, 역할별 상태 배지, 통합 연구실 탭을 담당합니다.
export default function Header({
  activeTab,
  onTabChange,
  currentUser,
  userRole,
  isAuthBusy,
  onGoogleLogin,
  onLogout,
  counts,
}) {
  const isAdmin = userRole === 'admin';
  const isMember = userRole === 'member';

  return (
    <header className="border-b border-stone-200 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
      {/* 현재 사용자의 접근 권한 수준을 색상으로 명확히 표시하는 상단 띠 */}
      <div
        className={`border-b px-4 py-2 text-xs sm:text-sm transition-colors ${
          isAdmin
            ? 'bg-amber-50 border-amber-200 text-amber-950'
            : isMember
              ? 'bg-indigo-50 border-indigo-200 text-indigo-950'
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
                  <strong className="font-semibold">연구실 관리자</strong> (
                  {currentUser?.email}) — 전체 공개·미공개 자료 관리, AI 분석,
                  멤버 권한 설정 가능
                </span>
              </>
            ) : isMember ? (
              <>
                <Users className="w-4 h-4 text-indigo-700 shrink-0" />
                <span>
                  <strong className="font-semibold">승인된 연구실 멤버</strong>{' '}
                  ({currentUser?.email}) — 공개 자료 및 연구실 미공개 자료 열람·AI
                  분석 사용 가능
                </span>
              </>
            ) : currentUser ? (
              <>
                <UserCheck className="w-4 h-4 text-sky-700 shrink-0" />
                <span>
                  <strong className="font-semibold">일반 열람자</strong> (
                  {currentUser?.email}) — 미공개 자료 접근 권한이 없어 전체 공개
                  자료만 표시됩니다.
                </span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  <strong className="font-semibold">방문자 공개 열람 모드</strong>{' '}
                  — 전체 공개 자료만 표시됩니다. 연구실 멤버·관리자는 Google
                  로그인을 해주세요.
                </span>
              </>
            )}
          </div>

          <span className="text-[11px] sm:text-xs opacity-75">
            나의 연구실 통합 워크스페이스
          </span>
        </div>
      </div>

      {/* 메인 로고 및 로그인 버튼 */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-100 flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-stone-500">
                Personal Research Lab
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                나의 연구실
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            {currentUser ? (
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
                          : isMember
                            ? 'bg-indigo-600 text-white'
                            : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {isAdmin
                        ? '관리자'
                        : isMember
                          ? '연구실 멤버'
                          : '일반 열람'}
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
                {isAuthBusy ? 'Google 로그인 중...' : 'Google 로그인'}
              </button>
            )}
          </div>
        </div>

        {/* 연구실 통합 네비게이션 탭 */}
        <nav
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3"
          aria-label="연구실 메뉴"
        >
          <TabButton
            active={activeTab === 'dashboard'}
            onClick={() => onTabChange('dashboard')}
            icon={LayoutDashboard}
            label="연구 현황 · AI 분석"
            count={counts.topics}
          />
          <TabButton
            active={activeTab === 'research'}
            onClick={() => onTabChange('research')}
            icon={BookOpen}
            label="연구 자료"
            count={counts.research}
          />
          <TabButton
            active={activeTab === 'ideas'}
            onClick={() => onTabChange('ideas')}
            icon={Feather}
            label="논문·콘텐츠 초고"
            count={counts.ideas}
          />
          <TabButton
            active={activeTab === 'tasks'}
            onClick={() => onTabChange('tasks')}
            icon={CheckSquare}
            label="후속 연구 업무"
            count={counts.openTasks}
          />
          {isAdmin && (
            <TabButton
              active={activeTab === 'admin'}
              onClick={() => onTabChange('admin')}
              icon={ShieldPlus}
              label="권한·보안 관리"
              count={counts.members}
            />
          )}
        </nav>
      </div>
    </header>
  );
}

function TabButton({ active, onClick, icon: Icon, label, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
        active
          ? 'bg-slate-900 text-white shadow-sm'
          : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
      <span
        className={`text-xs px-2 py-0.5 rounded-full ${
          active ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

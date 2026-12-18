import { BookOpen, Eye, Feather, Lock, ShieldCheck } from 'lucide-react';

// 상단 헤더: 사이트 제목, 방문자/관리자 모드 전환, 화면 탭 이동을 담당합니다.
export default function Header({
  activeTab,
  onTabChange,
  isAdminMode,
  onToggleAdminMode,
  researchCount,
  ideaCount,
}) {
  return (
    <header className="border-b border-stone-200 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
      {/* 방문자 모드 vs 관리자 모드를 색깔과 문구로 명확히 구분하는 상단 안내 띠 */}
      <div
        className={`border-b px-4 py-2 text-xs sm:text-sm transition-colors ${
          isAdminMode
            ? 'bg-amber-50 border-amber-200 text-amber-950'
            : 'bg-emerald-50/80 border-emerald-200/80 text-emerald-950'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            {isAdminMode ? (
              <>
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong className="font-semibold">관리자 편집 모드</strong> —
                  새 자료 등록, 초고 작성, 수정·삭제 버튼이 활성화되었습니다.
                </span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  <strong className="font-semibold">방문자 공개 열람 모드</strong>{' '}
                  — 외부 방문자에게 보이는 읽기 전용 화면입니다.
                </span>
              </>
            )}
          </div>
          <span className="text-[11px] sm:text-xs opacity-75">
            샘플 데이터 체험 버전 (로그인·서버 연결 전 UI)
          </span>
        </div>
      </div>

      {/* 메인 네비게이션 및 모드 전환 버튼 */}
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

          {/* 방문자 보기 / 관리자 편집 전환 스위치 */}
          <div
            className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-100/90 p-1 self-start md:self-auto"
            role="group"
            aria-label="화면 권한 모드 전환"
          >
            <button
              type="button"
              onClick={() => onToggleAdminMode(false)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                !isAdminMode
                  ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-200'
                  : 'text-stone-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-4 h-4" />
              방문자 공개 보기
            </button>
            <button
              type="button"
              onClick={() => onToggleAdminMode(true)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                isAdminMode
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 hover:text-slate-900'
              }`}
            >
              <Lock className="w-4 h-4" />
              관리자 편집 모드
            </button>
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

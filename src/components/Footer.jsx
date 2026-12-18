// 하단 바닥글: 현재 사이트가 샘플 데이터 기반 데모 화면임을 안내합니다.
export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-500">
        <p>
          <strong className="text-slate-700 font-semibold">
            나만의 연구 아카이브 &amp; 콘텐츠 노트
          </strong>{' '}
          — 영문학 연구 자료 정리 및 글감 기록을 위한 웹 공간
        </p>
        <p>
          현재 화면은 샘플 데이터로 동작하며, 새로고침 시 초기 샘플 상태로 돌아갑니다.
        </p>
      </div>
    </footer>
  );
}

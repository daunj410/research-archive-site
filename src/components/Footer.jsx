// 하단 바닥글: Firebase Spark 무료 요금제 기반 Auth + Firestore 연동을 안내합니다.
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
          Firebase 무료(Spark) 요금제 · Google 로그인 &amp; Firestore 실시간 저장소 연동
        </p>
      </div>
    </footer>
  );
}

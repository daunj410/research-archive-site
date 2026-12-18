import { EyeOff, Globe, Users } from 'lucide-react';

// 자료·노트·주제의 공개 범위(public / lab / private)를 시각적으로 구분하는 배지입니다.
export default function VisibilityBadge({ visibility = 'public' }) {
  if (visibility === 'private') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
        <EyeOff className="w-3 h-3" />
        관리자 비공개
      </span>
    );
  }

  if (visibility === 'lab') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200">
        <Users className="w-3 h-3" />
        연구실 미공개
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
      <Globe className="w-3 h-3" />
      전체 공개
    </span>
  );
}

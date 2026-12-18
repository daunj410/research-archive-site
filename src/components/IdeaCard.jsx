import {
  Calendar,
  FolderKanban,
  Loader2,
  Lock,
  Pencil,
  Trash2,
  Volume2,
} from 'lucide-react';
import VisibilityBadge from './VisibilityBadge';

function getStatusBadgeClass(status) {
  if (status === '발행 준비') {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (status === '초고 작성 중') {
    return 'bg-sky-50 text-sky-800 border-sky-200';
  }
  return 'bg-violet-50 text-violet-800 border-violet-200';
}

// 개별 논문·콘텐츠 초고 카드 컴포넌트입니다.
export default function IdeaCard({
  idea,
  isAdmin,
  deletingId,
  onSelectTag,
  onEdit,
  onDelete,
  onSpeak,
}) {
  const isDeleting = deletingId === idea.id;
  const dateText =
    idea.updatedAtLabel ||
    (typeof idea.updatedAt === 'string' ? idea.updatedAt : '최근 작성');

  return (
    <article className="bg-white rounded-2xl border border-stone-200 shadow-xs hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                idea.status
              )}`}
            >
              {idea.status}
            </span>
            <span className="text-xs font-medium text-stone-500">
              {idea.format}
            </span>
            <VisibilityBadge visibility={idea.visibility || 'public'} />
          </div>

          <span className="inline-flex items-center gap-1 text-xs text-stone-400">
            <Calendar className="w-3.5 h-3.5" />
            {dateText}
          </span>
        </div>

        {idea.topicTitle && (
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-800 mb-1.5">
            <FolderKanban className="w-3.5 h-3.5" />
            {idea.topicTitle}
          </p>
        )}

        <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2">
          {idea.title}
        </h3>

        <p className="text-sm text-slate-600 leading-relaxed mb-4">
          {idea.summary}
        </p>

        {idea.draftContent && (
          <div className="rounded-xl bg-[#FAF8F4] border border-stone-200/80 p-4 mb-4 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
              초고 · 구성 메모
            </p>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {idea.draftContent}
            </p>
          </div>
        )}

        {idea.tags && idea.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {idea.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(tag)}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-700 hover:bg-stone-200 transition cursor-pointer"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {isAdmin && (
        <div className="bg-amber-50/90 border-t-2 border-dashed border-amber-300 px-5 py-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900">
            <Lock className="w-3.5 h-3.5 text-amber-700" />
            관리자 전용
          </span>

          <div className="flex items-center gap-2">
            {onSpeak && (
              <button
                type="button"
                onClick={() => onSpeak(idea)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                음성 듣기
              </button>
            )}
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onEdit(idea)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              수정
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(idea.id, idea.title)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  삭제 중...
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  삭제
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

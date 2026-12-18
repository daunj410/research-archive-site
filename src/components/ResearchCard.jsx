import {
  AlertTriangle,
  ExternalLink,
  FolderKanban,
  Loader2,
  Lock,
  Pencil,
  Trash2,
  Volume2,
} from 'lucide-react';
import { getSafeExternalUrl } from '../utils/urlValidator';
import VisibilityBadge from './VisibilityBadge';

// 개별 연구 자료 카드: 상단은 열람 영역(공개 범위 배지 포함), 하단은 관리자 전용 버튼 영역입니다.
export default function ResearchCard({
  item,
  isAdmin,
  deletingId,
  onSelectTag,
  onEdit,
  onDelete,
  onSpeak,
}) {
  const safeUrl = getSafeExternalUrl(item.externalUrl);
  const isDeleting = deletingId === item.id;

  return (
    <article className="bg-white rounded-2xl border border-stone-200 shadow-xs hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-stone-100 text-stone-700">
              {item.category || '연구 자료'}
            </span>
            <VisibilityBadge visibility={item.visibility || 'public'} />
          </div>
          <span className="text-xs font-medium text-stone-500">
            {item.year}년
          </span>
        </div>

        {item.topicTitle && (
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-800 mb-1.5">
            <FolderKanban className="w-3.5 h-3.5" />
            {item.topicTitle}
          </p>
        )}

        <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2.5">
          {item.title}
        </h3>

        <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
          {item.summary}
        </p>

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {item.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(tag)}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-stone-100">
          {safeUrl ? (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-emerald-800 transition"
            >
              <span>{item.sourceLabel || '외부 논문·원문 링크 열기'}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              안전한 https:// 링크가 등록되지 않았습니다.
            </span>
          )}
        </div>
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
                onClick={() => onSpeak(item)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                음성 듣기
              </button>
            )}
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onEdit(item)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              수정
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(item.id, item.title)}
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

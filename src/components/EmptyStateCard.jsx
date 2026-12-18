import { FolderOpen, Loader2, Sparkles } from 'lucide-react';

// 검색 결과가 없거나 등록된 데이터가 하나도 없을 때 보여 주는 안내 카드입니다.
export default function EmptyStateCard({
  title,
  description,
  actionLabel,
  onAction,
  actionDisabled = false,
}) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center mb-4">
        <FolderOpen className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-stone-600 max-w-md leading-relaxed mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          disabled={actionDisabled}
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {actionDisabled ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {actionLabel}
        </button>
      )}
    </div>
  );
}

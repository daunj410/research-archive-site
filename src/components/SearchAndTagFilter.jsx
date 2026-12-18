import { Search, Tag, X } from 'lucide-react';

// 검색 입력창과 태그 필터 버튼을 함께 제공하는 공통 컴포넌트입니다.
export default function SearchAndTagFilter({
  searchQuery,
  onSearchChange,
  selectedTag,
  onSelectTag,
  availableTags,
  totalCount,
  filteredCount,
  placeholder,
}) {
  const hasActiveFilter = Boolean(searchQuery.trim() || selectedTag !== '전체');

  return (
    <section
      aria-label="검색 및 태그 필터"
      className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-4"
    >
      {/* 검색 입력창 + 결과 개수 표시 */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={placeholder}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-stone-200 bg-stone-50/70 text-sm text-slate-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400 focus:bg-white transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="검색어 지우기"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/70 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-sm text-stone-600 shrink-0">
          <span>
            표시 중 <strong className="text-slate-900">{filteredCount}</strong> /{' '}
            {totalCount}건
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectTag('전체');
              }}
              className="text-xs font-medium text-amber-800 hover:text-amber-950 underline underline-offset-2 cursor-pointer"
            >
              필터 초기화
            </button>
          )}
        </div>
      </div>

      {/* 클릭해서 걸러 볼 수 있는 태그 버튼 목록 */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 mr-1">
          <Tag className="w-3.5 h-3.5" />
          태그:
        </span>

        {['전체', ...availableTags].map((tag) => {
          const isSelected = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(tag)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {tag === '전체' ? '전체 보기' : `#${tag}`}
            </button>
          );
        })}
      </div>
    </section>
  );
}

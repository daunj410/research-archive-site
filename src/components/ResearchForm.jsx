import { useEffect, useState } from 'react';
import { Loader2, Lock, PlusCircle, Save, X } from 'lucide-react';
import { VISIBILITY_OPTIONS } from '../config/admin';
import { isValidHttpsUrl, parseTagsInput } from '../utils/urlValidator';

// 관리자 전용 연구 자료 등록·수정 폼 컴포넌트입니다.
export default function ResearchForm({
  editingItem,
  topics = [],
  isSubmitting,
  onSave,
  onCancel,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('논문 · 연구 노트');
  const [year, setYear] = useState('2026');
  const [topicTitle, setTopicTitle] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [summary, setSummary] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title || '');
      setCategory(editingItem.category || '논문 · 연구 노트');
      setYear(editingItem.year || '2026');
      setTopicTitle(editingItem.topicTitle || '');
      setVisibility(editingItem.visibility || 'public');
      setSummary(editingItem.summary || '');
      setTagsText((editingItem.tags || []).join(', '));
      setExternalUrl(editingItem.externalUrl || '');
      setSourceLabel(editingItem.sourceLabel || '');
      setErrorMessage('');
    } else {
      setTitle('');
      setCategory('논문 · 연구 노트');
      setYear('2026');
      setTopicTitle('');
      setVisibility('public');
      setSummary('');
      setTagsText('');
      setExternalUrl('');
      setSourceLabel('');
      setErrorMessage('');
    }
  }, [editingItem]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!title.trim() || !summary.trim()) {
      setErrorMessage('제목과 연구 요약은 꼭 입력해 주세요.');
      return;
    }

    if (!isValidHttpsUrl(externalUrl)) {
      setErrorMessage(
        '외부 링크(Google Drive·논문 URL)는 https:// 로 시작하는 올바른 주소만 등록할 수 있습니다.'
      );
      return;
    }

    setErrorMessage('');

    try {
      await onSave({
        id: editingItem ? editingItem.id : null,
        title: title.trim(),
        category: category.trim() || '연구 자료',
        year: year.trim() || '2026',
        topicTitle,
        visibility,
        summary: summary.trim(),
        tags: parseTagsInput(tagsText),
        externalUrl: externalUrl.trim(),
        sourceLabel: sourceLabel.trim() || '외부 논문·자료 링크 열기',
      });
    } catch (error) {
      setErrorMessage(
        error?.message || '연구 자료를 저장하지 못했습니다. 다시 시도해 주세요.'
      );
    }
  };

  return (
    <section
      aria-label="관리자 연구 자료 작성 폼"
      className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/70 p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-600 text-white text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            관리자 전용 영역
          </span>
          <h2 className="text-lg font-bold text-amber-950">
            {editingItem ? '연구 자료 수정하기' : '새 연구 자료 등록하기'}
          </h2>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1 text-xs font-medium text-amber-900 hover:text-amber-950 px-2.5 py-1.5 rounded-lg hover:bg-amber-100 disabled:opacity-50 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
          닫기
        </button>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              연구 자료 제목 *
            </label>
            <input
              type="text"
              value={title}
              disabled={isSubmitting}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="예: 셰익스피어 『맥베스』의 상징과 운명관"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              분류
            </label>
            <input
              type="text"
              value={category}
              disabled={isSubmitting}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="예: 논문 · 영시"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              연도
            </label>
            <input
              type="text"
              value={year}
              disabled={isSubmitting}
              onChange={(event) => setYear(event.target.value)}
              placeholder="2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            />
          </div>
        </div>

        {/* 공개 범위 및 연결 연구 주제 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              접근 권한 (공개 범위)
            </label>
            <select
              value={visibility}
              disabled={isSubmitting}
              onChange={(event) => setVisibility(event.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            >
              {VISIBILITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} — {opt.description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              연결할 연구 주제 (선택)
            </label>
            <select
              value={topicTitle}
              disabled={isSubmitting}
              onChange={(event) => setTopicTitle(event.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            >
              <option value="">주제 미지정</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.title}>
                  {topic.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-amber-950 mb-1.5">
            핵심 요약 *
          </label>
          <textarea
            rows={3}
            value={summary}
            disabled={isSubmitting}
            onChange={(event) => setSummary(event.target.value)}
            placeholder="방문자가 이 연구 자료의 핵심 내용을 한눈에 이해할 수 있도록 2~3문장으로 요약해 주세요."
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              외부 파일(Google Drive)·논문 링크 (https:// 필수) *
            </label>
            <input
              type="url"
              value={externalUrl}
              disabled={isSubmitting}
              onChange={(event) => setExternalUrl(event.target.value)}
              placeholder="https://drive.google.com/file/d/... 또는 학술지 링크"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              링크 버튼 이름 (선택)
            </label>
            <input
              type="text"
              value={sourceLabel}
              disabled={isSubmitting}
              onChange={(event) => setSourceLabel(event.target.value)}
              placeholder="예: Google Drive PDF 열기, 학술지 원문 보기"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-amber-950 mb-1.5">
            태그 (쉼표로 구분)
          </label>
          <input
            type="text"
            value={tagsText}
            disabled={isSubmitting}
            onChange={(event) => setTagsText(event.target.value)}
            placeholder="예: 셰익스피어, 비극, 서사학"
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl border border-amber-300 bg-white text-sm font-medium text-amber-950 hover:bg-amber-100 disabled:opacity-50 transition cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer shadow-xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Firestore에 저장 중...
              </>
            ) : editingItem ? (
              <>
                <Save className="w-4 h-4" />
                수정 내용 저장
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                연구 자료 저장
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

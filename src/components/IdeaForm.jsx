import { useEffect, useState } from 'react';
import { Feather, Loader2, Lock, Save, X } from 'lucide-react';
import { VISIBILITY_OPTIONS } from '../config/admin';
import {
  IDEA_FORMAT_OPTIONS,
  IDEA_STATUS_OPTIONS,
} from '../data/sampleData';
import { parseTagsInput } from '../utils/urlValidator';

// 관리자 전용 논문·콘텐츠 초고 및 아이디어 작성·수정 폼 컴포넌트입니다.
export default function IdeaForm({
  editingIdea,
  topics = [],
  isSubmitting,
  onSave,
  onCancelEdit,
}) {
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState(IDEA_FORMAT_OPTIONS[0]);
  const [status, setStatus] = useState(IDEA_STATUS_OPTIONS[0]);
  const [topicTitle, setTopicTitle] = useState('');
  const [visibility, setVisibility] = useState('lab');
  const [summary, setSummary] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (editingIdea) {
      setTitle(editingIdea.title || '');
      setFormat(editingIdea.format || IDEA_FORMAT_OPTIONS[0]);
      setStatus(editingIdea.status || IDEA_STATUS_OPTIONS[0]);
      setTopicTitle(editingIdea.topicTitle || '');
      setVisibility(editingIdea.visibility || 'lab');
      setSummary(editingIdea.summary || '');
      setDraftContent(editingIdea.draftContent || '');
      setTagsText((editingIdea.tags || []).join(', '));
      setErrorMessage('');
    } else {
      setTitle('');
      setFormat(IDEA_FORMAT_OPTIONS[0]);
      setStatus(IDEA_STATUS_OPTIONS[0]);
      setTopicTitle('');
      setVisibility('lab');
      setSummary('');
      setDraftContent('');
      setTagsText('');
      setErrorMessage('');
    }
  }, [editingIdea]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!title.trim() || !summary.trim()) {
      setErrorMessage('아이디어 제목과 한 줄 요약은 꼭 입력해 주세요.');
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    setErrorMessage('');

    try {
      await onSave({
        id: editingIdea ? editingIdea.id : null,
        title: title.trim(),
        format,
        status,
        topicTitle,
        visibility,
        updatedAt: today,
        summary: summary.trim(),
        draftContent: draftContent.trim(),
        tags: parseTagsInput(tagsText),
      });

      if (!editingIdea) {
        setTitle('');
        setSummary('');
        setDraftContent('');
        setTagsText('');
      }
    } catch (error) {
      setErrorMessage(
        error?.message ||
          '아이디어를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.'
      );
    }
  };

  return (
    <section
      aria-label="관리자 콘텐츠 아이디어 작성 폼"
      className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/70 p-5 sm:p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-600 text-white text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            관리자 전용 작성 영역
          </span>
          <h2 className="text-lg font-bold text-amber-950">
            {editingIdea
              ? '논문·콘텐츠 초고 수정하기'
              : '새 논문·콘텐츠 초고 기록하기'}
          </h2>
        </div>

        {editingIdea && (
          <button
            type="button"
            onClick={onCancelEdit}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-900 hover:text-amber-950 px-2.5 py-1.5 rounded-lg hover:bg-amber-100 disabled:opacity-50 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
            수정 취소
          </button>
        )}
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
              제목 *
            </label>
            <input
              type="text"
              value={title}
              disabled={isSubmitting}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="예: 영미 단편소설 서사 구조 논문 서론 초고"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              형식
            </label>
            <select
              value={format}
              disabled={isSubmitting}
              onChange={(event) => setFormat(event.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            >
              {IDEA_FORMAT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              진행 상태
            </label>
            <select
              value={status}
              disabled={isSubmitting}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            >
              {IDEA_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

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
            핵심 기획 요약 *
          </label>
          <input
            type="text"
            value={summary}
            disabled={isSubmitting}
            onChange={(event) => setSummary(event.target.value)}
            placeholder="핵심 논지와 대상 독자를 한두 문장으로 적어 보세요."
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-amber-950 mb-1.5">
            초고 본문 / 구성 메모
          </label>
          <textarea
            rows={4}
            value={draftContent}
            disabled={isSubmitting}
            onChange={(event) => setDraftContent(event.target.value)}
            placeholder="도입부 문장, 핵심 질문, 인용하고 싶은 원문 구절 등을 자유롭게 메모하세요."
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={tagsText}
              disabled={isSubmitting}
              onChange={(event) => setTagsText(event.target.value)}
              placeholder="예: 영시, 특강, 번역"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:bg-stone-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer shadow-xs shrink-0"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Firestore에 저장 중...
              </>
            ) : editingIdea ? (
              <>
                <Save className="w-4 h-4" />
                초고 수정 저장
              </>
            ) : (
              <>
                <Feather className="w-4 h-4" />
                아이디어 저장하기
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

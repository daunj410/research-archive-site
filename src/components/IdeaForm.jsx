import { useEffect, useState } from 'react';
import { Feather, Lock, Save, X } from 'lucide-react';
import {
  IDEA_FORMAT_OPTIONS,
  IDEA_STATUS_OPTIONS,
} from '../data/sampleData';
import { parseTagsInput } from '../utils/urlValidator';

// 관리자 전용 콘텐츠 초고 및 아이디어 작성·수정 폼 컴포넌트입니다.
export default function IdeaForm({ editingIdea, onSave, onCancelEdit }) {
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState(IDEA_FORMAT_OPTIONS[0]);
  const [status, setStatus] = useState(IDEA_STATUS_OPTIONS[0]);
  const [summary, setSummary] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // 수정할 아이디어를 선택하면 입력칸에 기존 내용을 자동으로 채웁니다.
  useEffect(() => {
    if (editingIdea) {
      setTitle(editingIdea.title || '');
      setFormat(editingIdea.format || IDEA_FORMAT_OPTIONS[0]);
      setStatus(editingIdea.status || IDEA_STATUS_OPTIONS[0]);
      setSummary(editingIdea.summary || '');
      setDraftContent(editingIdea.draftContent || '');
      setTagsText((editingIdea.tags || []).join(', '));
      setErrorMessage('');
    } else {
      setTitle('');
      setFormat(IDEA_FORMAT_OPTIONS[0]);
      setStatus(IDEA_STATUS_OPTIONS[0]);
      setSummary('');
      setDraftContent('');
      setTagsText('');
      setErrorMessage('');
    }
  }, [editingIdea]);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!title.trim() || !summary.trim()) {
      setErrorMessage('아이디어 제목과 한 줄 요약은 꼭 입력해 주세요.');
      return;
    }

    // 오늘 날짜를 YYYY-MM-DD 형식으로 기록합니다.
    const today = new Date().toISOString().slice(0, 10);

    onSave({
      id: editingIdea ? editingIdea.id : `idea-${Date.now()}`,
      title: title.trim(),
      format,
      status,
      updatedAt: today,
      summary: summary.trim(),
      draftContent: draftContent.trim(),
      tags: parseTagsInput(tagsText),
    });

    // 새 글 작성이었다면 입력칸을 비워 다음 글을 바로 쓸 수 있게 합니다.
    if (!editingIdea) {
      setTitle('');
      setSummary('');
      setDraftContent('');
      setTagsText('');
    }
    setErrorMessage('');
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
              ? '콘텐츠 초고·아이디어 수정하기'
              : '새 콘텐츠 초고 · 아이디어 기록하기'}
          </h2>
        </div>

        {editingIdea && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-900 hover:text-amber-950 px-2.5 py-1.5 rounded-lg hover:bg-amber-100 transition cursor-pointer"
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
              콘텐츠 제목 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="예: 영미 단편소설로 배우는 영어 에세이 구성법"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              콘텐츠 형식
            </label>
            <select
              value={format}
              onChange={(event) => setFormat(event.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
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
              onChange={(event) => setStatus(event.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {IDEA_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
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
            onChange={(event) => setSummary(event.target.value)}
            placeholder="어떤 독자를 대상으로 무엇을 전하고 싶은지 한두 문장으로 적어 보세요."
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-amber-950 mb-1.5">
            초고 본문 / 구성 메모
          </label>
          <textarea
            rows={4}
            value={draftContent}
            onChange={(event) => setDraftContent(event.target.value)}
            placeholder="도입부 문장, 핵심 질문, 인용하고 싶은 원문 구절 등을 자유롭게 메모하세요."
            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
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
              onChange={(event) => setTagsText(event.target.value)}
              placeholder="예: 영시, 특강, 번역"
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition cursor-pointer shadow-xs shrink-0"
          >
            {editingIdea ? (
              <>
                <Save className="w-4 h-4" />
                초고 수정 저장
              </>
            ) : (
              <>
                <Feather className="w-4 h-4" />
                아이디어 추가하기
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

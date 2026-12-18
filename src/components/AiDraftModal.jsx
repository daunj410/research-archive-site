import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Database,
  KeyRound,
  Loader2,
  Lock,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { VISIBILITY_OPTIONS } from '../config/admin';
import {
  IDEA_FORMAT_OPTIONS,
  IDEA_STATUS_OPTIONS,
} from '../data/sampleData';
import {
  AI_PROMPT_PRESETS,
  GEMINI_MODEL,
  clearGeminiKey,
  generateContentDraftWithGemini,
  getStoredGeminiKey,
  maskGeminiKey,
  saveGeminiKey,
} from '../services/geminiService';
import { parseTagsInput } from '../utils/urlValidator';

// 관리자 전용 AI 초고 생성 & Gemini API 키(localStorage) 관리 모달입니다.
export default function AiDraftModal({
  isOpen,
  onClose,
  topics = [],
  researchItems = [],
  onSaveToFirestore,
}) {
  // localStorage API 키 상태
  const [storedKey, setStoredKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [keyMessage, setKeyMessage] = useState('');

  // 생성 조건 상태
  const [presetId, setPresetId] = useState(AI_PROMPT_PRESETS[0].id);
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [selectedResearchId, setSelectedResearchId] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');

  // AI 생성 및 저장 진행 상태
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  // 생성 결과(검토·수정 가능)
  const [hasDraft, setHasDraft] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftFormat, setDraftFormat] = useState(IDEA_FORMAT_OPTIONS[0]);
  const [draftStatus, setDraftStatus] = useState('초고 작성 중');
  const [draftVisibility, setDraftVisibility] = useState('lab');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftTagsText, setDraftTagsText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStoredKey(getStoredGeminiKey());
      setKeyInput('');
      setKeyMessage('');
      setErrorMessage('');
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedTopic =
    topics.find((item) => item.id === selectedTopicId) || null;
  const selectedResearch =
    researchItems.find((item) => item.id === selectedResearchId) || null;

  // API 키를 브라우저 localStorage에만 저장
  const handleSaveKey = (event) => {
    event.preventDefault();
    setErrorMessage('');
    try {
      const saved = saveGeminiKey(keyInput);
      setStoredKey(saved);
      setKeyInput('');
      setKeyMessage('API 키가 내 브라우저(localStorage)에 안전하게 저장되었습니다.');
    } catch (error) {
      setErrorMessage(error?.message || 'API 키를 저장하지 못했습니다.');
    }
  };

  // API 키 삭제
  const handleDeleteKey = () => {
    clearGeminiKey();
    setStoredKey('');
    setKeyMessage('저장된 API 키를 브라우저에서 삭제했습니다.');
  };

  // gemini-3.5-flash-lite 호출해 초고 생성
  const handleGenerate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setErrorMessage('');
    setKeyMessage('');
    setCopied(false);

    try {
      const result = await generateContentDraftWithGemini({
        presetId,
        selectedTopic,
        selectedResearch,
        customPrompt,
      });

      setDraftTitle(result.title);
      setDraftFormat(
        IDEA_FORMAT_OPTIONS.includes(result.format)
          ? result.format
          : IDEA_FORMAT_OPTIONS[0]
      );
      setDraftStatus(result.status || '초고 작성 중');
      setDraftSummary(result.summary);
      setDraftContent(result.draftContent);
      setDraftTagsText((result.tags || []).join(', '));
      setHasDraft(true);
    } catch (error) {
      setErrorMessage(
        error?.message || 'AI 초고 생성 중 문제가 발생했습니다.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // 생성 결과 클립보드 복사
  const handleCopyResult = async () => {
    const fullText = `[제목] ${draftTitle}\n[형식] ${draftFormat}\n[요약] ${draftSummary}\n\n${draftContent}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage('클립보드 복사에 실패했습니다. 직접 드래그해 복사해 주세요.');
    }
  };

  // 검토·수정된 초고를 Firestore에 원클릭 저장
  const handleSaveToDb = async () => {
    if (isSaving || !hasDraft) return;
    if (!draftTitle.trim() || !draftSummary.trim()) {
      setErrorMessage('제목과 핵심 요약은 비워 둘 수 없습니다.');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveToFirestore({
        id: null,
        title: draftTitle.trim(),
        format: draftFormat,
        status: IDEA_STATUS_OPTIONS.includes(draftStatus)
          ? draftStatus
          : '초고 작성 중',
        topicTitle: selectedTopic?.title || '',
        visibility: draftVisibility,
        updatedAt: new Date().toISOString().slice(0, 10),
        summary: draftSummary.trim(),
        draftContent: draftContent.trim(),
        tags: parseTagsInput(draftTagsText),
      });
      setHasDraft(false);
      onClose();
    } catch (error) {
      setErrorMessage(
        error?.message || 'Firestore 저장 중 오류가 발생했습니다.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="AI 초고 생성 및 Gemini API 키 설정"
    >
      <div className="bg-white rounded-3xl border border-stone-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* 모달 헤더 */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  AI 초고 생성 &amp; API 키 설정
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  관리자 전용
                </span>
              </div>
              <p className="text-xs text-stone-500">
                모델: <code>{GEMINI_MODEL}</code> · 브라우저 localStorage 키
                보안 저장
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 1. Gemini API 키 설정 영역 */}
          <section className="rounded-2xl border border-stone-200 bg-[#FAF8F4] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  Gemini API 키 설정 (내 브라우저 전용)
                </h3>
              </div>

              {storedKey ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    저장됨: {maskGeminiKey(storedKey)}
                  </span>
                  <button
                    type="button"
                    onClick={handleDeleteKey}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 bg-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    삭제
                  </button>
                </div>
              ) : (
                <span className="text-xs font-medium text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                  아직 키가 저장되지 않음
                </span>
              )}
            </div>

            <form onSubmit={handleSaveKey} className="flex flex-col sm:flex-row gap-2">
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Google AI Studio에서 발급받은 Gemini API 키를 붙여넣으세요 (AIza...)"
                className="flex-1 px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 cursor-pointer shrink-0"
              >
                브라우저에 저장
              </button>
            </form>

            <p className="text-[11px] text-stone-500 leading-relaxed">
              안심하세요: 입력한 키는 현재 사용 중인 브라우저의{' '}
              <code>localStorage</code>에만 저장되며 GitHub 저장소나 소스코드에
              절대 포함되지 않습니다.
            </p>

            {keyMessage && (
              <p className="text-xs font-semibold text-emerald-700">
                ✓ {keyMessage}
              </p>
            )}
          </section>

          {errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 2. 프롬프트 프리셋 & 참고 자료 선택 */}
          <section className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                1) 글쓰기 프리셋 선택
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {AI_PROMPT_PRESETS.map((preset) => {
                  const active = presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setPresetId(preset.id)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600'
                          : 'border-stone-200 bg-white hover:bg-stone-50'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900">
                        {preset.label}
                      </p>
                      <p className="text-[11px] text-stone-500 mt-1 leading-snug">
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  2) 참고할 연구 주제 (선택)
                </label>
                <select
                  value={selectedTopicId}
                  onChange={(e) => setSelectedTopicId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm"
                >
                  <option value="">주제 선택 안 함</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  3) 참고할 연구 자료 (선택)
                </label>
                <select
                  value={selectedResearchId}
                  onChange={(e) => setSelectedResearchId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm"
                >
                  <option value="">연구 자료 선택 안 함</option>
                  {researchItems.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                4) 추가 요청사항 (선택)
              </label>
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="예: 비전공자 대학생 눈높이에 맞춰 쉬운 비유를 1개 넣어 주세요."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm"
              />
            </div>

            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xs cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {GEMINI_MODEL}로 초고 생성 중...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  AI로 초고 · 아이디어 생성하기
                </>
              )}
            </button>
          </section>

          {/* 3. 생성 결과 검토·수정·복사 및 원클릭 Firestore 저장 */}
          {hasDraft && (
            <section className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-indigo-950">
                  생성 결과 검토 및 수정
                </h3>
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-white text-xs font-semibold text-indigo-900 hover:bg-indigo-50 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      결과 복사
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    제목
                  </label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    공개 범위
                  </label>
                  <select
                    value={draftVisibility}
                    onChange={(e) => setDraftVisibility(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
                  >
                    {VISIBILITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  핵심 요약
                </label>
                <input
                  type="text"
                  value={draftSummary}
                  onChange={(e) => setDraftSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  초고 본문 (자유롭게 수정 가능)
                </label>
                <textarea
                  rows={6}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  태그 (쉼표 구분)
                </label>
                <input
                  type="text"
                  value={draftTagsText}
                  onChange={(e) => setDraftTagsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
                />
              </div>

              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveToDb}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xs cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Firestore에 저장 중...
                  </>
                ) : (
                  <>
                    <Database className="w-4 h-4" />
                    검토 완료 · Firestore에 원클릭 저장하기
                  </>
                )}
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Download,
  Loader2,
  Volume2,
  X,
} from 'lucide-react';
import {
  GEMINI_TTS_MODEL,
  TTS_VOICE_OPTIONS,
  generateSpeechWithGemini,
  getStoredGeminiKey,
} from '../services/geminiService';

// gemini-3.8-flash-tts 모델을 사용해 연구 자료·초고·영문 원문을 음성으로 읽어 주는 모달입니다.
export default function TtsPlayerModal({
  isOpen,
  initialTitle = 'AI 음성 낭독 (TTS)',
  initialText = '',
  onClose,
  onOpenApiKeyModal,
}) {
  const [text, setText] = useState('');
  const [voiceName, setVoiceName] = useState(TTS_VOICE_OPTIONS[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setText(initialText || '');
      setErrorMessage('');
    }
  }, [isOpen, initialText]);

  // 기존 생성된 오디오 Blob URL 메모리 정리
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  if (!isOpen) return null;

  const hasApiKey = Boolean(getStoredGeminiKey());

  const handleGenerateSpeech = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setErrorMessage('');

    try {
      const result = await generateSpeechWithGemini({
        text,
        voiceName,
      });

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      setAudioUrl(result.audioUrl);
    } catch (error) {
      setErrorMessage(
        error?.message || '음성을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="AI 음성 낭독 TTS 플레이어"
    >
      <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full shadow-2xl overflow-hidden">
        {/* 모달 헤더 */}
        <div className="border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {initialTitle}
              </h2>
              <p className="text-xs text-stone-500">
                모델: <code>{GEMINI_TTS_MODEL}</code> · 영어 원문·한국어 초고
                낭독 및 WAV 저장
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

        <div className="p-6 space-y-5">
          {!hasApiKey && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-950 flex flex-wrap items-center justify-between gap-2">
              <span>
                음성을 만들려면 브라우저에 Gemini API 키가 저장되어 있어야
                합니다.
              </span>
              {onOpenApiKeyModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenApiKeyModal();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 cursor-pointer"
                >
                  API 키 입력하러 가기
                </button>
              )}
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              낭독할 텍스트 (한국어 · 영어 원문 모두 가능)
            </label>
            <textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="여기에 연구 요약, 강의 대본, 또는 셰익스피어 원문 구절을 입력하거나 수정하세요."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F4] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                AI 목소리 선택
              </label>
              <select
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm"
              >
                {TTS_VOICE_OPTIONS.map((voice) => (
                  <option key={voice.id} value={voice.id}>
                    {voice.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={isGenerating || !text.trim()}
              onClick={handleGenerateSpeech}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xs cursor-pointer shrink-0"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  음성 생성 중...
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  AI 음성 생성 및 듣기
                </>
              )}
            </button>
          </div>

          {/* 생성된 음성 오디오 플레이어 & WAV 다운로드 */}
          {audioUrl && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-900">
                  🔊 생성된 AI 음성 ({voiceName})
                </span>
                <a
                  href={audioUrl}
                  download={`research-tts-${Date.now()}.wav`}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  WAV 다운로드
                </a>
              </div>
              <audio controls autoPlay src={audioUrl} className="w-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

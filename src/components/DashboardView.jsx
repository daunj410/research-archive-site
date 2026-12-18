import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Feather,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  PlusCircle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  TOPIC_STAGE_OPTIONS,
  VISIBILITY_OPTIONS,
} from '../config/admin';
import VisibilityBadge from './VisibilityBadge';

// 연구 주제별 진행 상황, 논문 작성 현황, AI 연구 분석 및 후속 업무 도출을 통합 제공하는 대시보드입니다.
export default function DashboardView({
  userRole,
  topics,
  researchItems,
  contentIdeas,
  tasks,
  aiStatus,
  aiResult,
  aiLoading,
  aiError,
  onRunAiAnalysis,
  onAddSuggestedTask,
  onSaveTopic,
  onDeleteTopic,
  onNavigateTab,
}) {
  const isAdmin = userRole === 'admin';
  const canUseAi = userRole === 'admin' || userRole === 'member';

  const [selectedFocusTopic, setSelectedFocusTopic] = useState('전체 연구실 통합 분석');
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [savingTopic, setSavingTopic] = useState(false);
  const [addedTaskTitles, setAddedTaskTitles] = useState([]);

  // 주제 입력 폼 상태
  const [title, setTitle] = useState('');
  const [stage, setStage] = useState(TOPIC_STAGE_OPTIONS[0]);
  const [progress, setProgress] = useState(25);
  const [targetVenue, setTargetVenue] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [visibility, setVisibility] = useState('lab');
  const [summary, setSummary] = useState('');

  const openCount = tasks.filter((t) => t.status !== '완료').length;
  const doneCount = tasks.filter((t) => t.status === '완료').length;

  const openCreateForm = () => {
    setEditingTopic(null);
    setTitle('');
    setStage(TOPIC_STAGE_OPTIONS[0]);
    setProgress(20);
    setTargetVenue('');
    setDueDate('');
    setVisibility('lab');
    setSummary('');
    setShowTopicForm(true);
  };

  const openEditForm = (topic) => {
    setEditingTopic(topic);
    setTitle(topic.title || '');
    setStage(topic.stage || TOPIC_STAGE_OPTIONS[0]);
    setProgress(Number(topic.progress) || 0);
    setTargetVenue(topic.targetVenue || '');
    setDueDate(topic.dueDate || '');
    setVisibility(topic.visibility || 'lab');
    setSummary(topic.summary || '');
    setShowTopicForm(true);
  };

  const handleTopicSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim() || savingTopic) return;
    setSavingTopic(true);

    try {
      await onSaveTopic({
        id: editingTopic ? editingTopic.id : null,
        title: title.trim(),
        stage,
        progress: Number(progress) || 0,
        targetVenue: targetVenue.trim(),
        dueDate,
        visibility,
        summary: summary.trim(),
      });
      setShowTopicForm(false);
      setEditingTopic(null);
    } finally {
      setSavingTopic(false);
    }
  };

  const handleAcceptAiTask = async (taskSuggestion) => {
    await onAddSuggestedTask({
      title: taskSuggestion.title,
      priority: ['높음', '보통', '낮음'].includes(taskSuggestion.priority)
        ? taskSuggestion.priority
        : '보통',
      topicTitle: taskSuggestion.topicTitle || '일반 연구',
      reason: taskSuggestion.reason || '',
      status: '할 일',
      source: 'ai',
      visibility: 'lab',
    });
    setAddedTaskTitles((prev) => [...prev, taskSuggestion.title]);
  };

  return (
    <div className="space-y-8">
      {/* 1. 상단 연구실 현황 요약 카드 4개 */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FolderKanban}
          label="진행 중인 연구 주제"
          value={`${topics.length}건`}
          sub="논문·프로젝트 현황"
          onClick={() => {}}
        />
        <StatCard
          icon={BookOpen}
          label="열람 가능 연구 자료"
          value={`${researchItems.length}건`}
          sub="공개 + 권한 내 자료"
          onClick={() => onNavigateTab('research')}
        />
        <StatCard
          icon={Feather}
          label="논문·콘텐츠 초고"
          value={`${contentIdeas.length}건`}
          sub="아이디어·집필 기록"
          onClick={() => onNavigateTab('ideas')}
        />
        <StatCard
          icon={CheckSquare}
          label="남은 후속 연구 업무"
          value={`${openCount}건`}
          sub={`완료됨 ${doneCount}건`}
          onClick={() => onNavigateTab('tasks')}
        />
      </section>

      {/* 2. AI 연구 분석 & 후속 업무 도출 섹션 (관리자 및 승인된 연구실 멤버 전용) */}
      <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-amber-50/60 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-600 text-white text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                AI 연구 비서 (Gemini 서버 보안 연동)
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                  aiStatus.configured
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-stone-200 text-stone-700'
                }`}
              >
                {aiStatus.configured
                  ? '서버 API 키 연결됨'
                  : '서버 GEMINI_API_KEY 설정 대기'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              축적된 연구 자료·아이디어 종합 분석 및 후속 업무 도출
            </h2>
            <p className="text-sm text-stone-600">
              현재 데이터베이스의 연구 주제, 자료 요약, 논문 초고를 AI가 분석해
              연구 진행 상황 요약과 다음 실행 과제를 제안합니다.
            </p>
          </div>

          {canUseAi ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <select
                value={selectedFocusTopic}
                onChange={(e) => setSelectedFocusTopic(e.target.value)}
                aria-label="AI 분석 대상 주제 선택"
                className="px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option value="전체 연구실 통합 분석">
                  전체 연구실 통합 분석
                </option>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.title}>
                    주제: {topic.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={aiLoading}
                onClick={() => onRunAiAnalysis(selectedFocusTopic)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xs cursor-pointer"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    AI가 연구 기록 분석 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    AI 분석 실행
                  </>
                )}
              </button>
            </div>
          ) : (
            <span className="text-xs font-medium text-indigo-900 bg-indigo-100/80 px-3.5 py-2 rounded-xl self-start lg:self-auto">
              승인된 연구실 멤버·관리자 로그인 시 AI 분석을 실행할 수 있습니다.
            </span>
          )}
        </div>

        {aiError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
            {/* 왼쪽: 진행 상황 요약 및 인사이트 */}
            <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-indigo-950 mb-1.5">
                  📊 현재 연구 진행 상황 진단
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {aiResult.overallProgressSummary}
                </p>
              </div>

              {aiResult.keyInsights?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                    발견된 연구 연결고리 · 보완 포인트
                  </h4>
                  <ul className="space-y-2">
                    {aiResult.keyInsights.map((insight, index) => (
                      <li
                        key={index}
                        className="text-sm text-slate-700 bg-stone-50 rounded-xl px-3.5 py-2.5 border border-stone-100"
                      >
                        • {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 오른쪽: AI가 도출한 후속 연구 업무 */}
            <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-indigo-950">
                  ✅ 도출된 후속 연구 업무
                </h3>
                <span className="text-xs text-stone-500">
                  클릭 시 연구 업무 DB에 바로 저장
                </span>
              </div>

              <div className="space-y-3">
                {(aiResult.suggestedTasks || []).map((task, idx) => {
                  const alreadyAdded = addedTaskTitles.includes(task.title);
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3.5 flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                              우선순위: {task.priority}
                            </span>
                            {task.topicTitle && (
                              <span className="text-[11px] text-stone-500">
                                {task.topicTitle}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-slate-900">
                            {task.title}
                          </p>
                        </div>

                        {canUseAi && (
                          <button
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() => handleAcceptAiTask(task)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition cursor-pointer ${
                              alreadyAdded
                                ? 'bg-emerald-100 text-emerald-800 cursor-default'
                                : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            {alreadyAdded ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                등록됨
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                업무 추가
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      {task.reason && (
                        <p className="text-xs text-stone-600 leading-relaxed">
                          {task.reason}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. 연구 주제별 진행 사항 및 논문 작성 현황 */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              연구 주제별 진행 사항 · 논문 작성 현황
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              진행 중인 논문과 연구 프로젝트의 단계, 목표 학술지, 진척도를 한눈에
              관리합니다.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition shadow-xs self-start sm:self-auto cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              새 연구 주제 등록
            </button>
          )}
        </div>

        {/* 관리자 전용 연구 주제 작성/수정 폼 */}
        {isAdmin && showTopicForm && (
          <form
            onSubmit={handleTopicSubmit}
            className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/70 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-amber-950">
                {editingTopic ? '연구 주제 수정하기' : '새 연구 주제 등록하기'}
              </h3>
              <button
                type="button"
                onClick={() => setShowTopicForm(false)}
                className="p-1.5 rounded-lg text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  연구 주제 / 논문 제목 *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 셰익스피어 비극과 디지털 텍스트 분석 논문"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  현재 진행 단계
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
                >
                  {TOPIC_STAGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  공개 범위 (접근 권한)
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
                >
                  {VISIBILITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  진척도 ({progress}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="w-full accent-amber-600 mt-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  목표 학술지 / 발표처
                </label>
                <input
                  type="text"
                  value={targetVenue}
                  onChange={(e) => setTargetVenue(e.target.value)}
                  placeholder="예: 한국셰익스피어학회 춘계학술대회"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  목표 마감일
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-950 mb-1">
                연구 목표 및 현황 메모
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="핵심 연구 질문과 현재까지 진행된 분량 등을 적어 주세요."
                className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTopicForm(false)}
                className="px-4 py-2 rounded-xl border border-amber-300 bg-white text-sm font-medium text-amber-950 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={savingTopic}
                className="px-5 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
              >
                {savingTopic ? '저장 중...' : '연구 주제 저장'}
              </button>
            </div>
          </form>
        )}

        {/* 연구 주제 카드 목록 */}
        {topics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {topics.map((topic) => {
              const linkedResearch = researchItems.filter(
                (r) => r.topicTitle === topic.title
              ).length;
              const linkedIdeas = contentIdeas.filter(
                (i) => i.topicTitle === topic.title
              ).length;
              const linkedTasks = tasks.filter(
                (t) => t.topicTitle === topic.title && t.status !== '완료'
              ).length;

              return (
                <article
                  key={topic.id}
                  className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-900 text-white">
                        {topic.stage}
                      </span>
                      <VisibilityBadge visibility={topic.visibility} />
                    </div>
                    {topic.dueDate && (
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                        <Calendar className="w-3.5 h-3.5" />
                        마감 {topic.dueDate}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {topic.title}
                    </h3>
                    {topic.targetVenue && (
                      <p className="text-xs font-medium text-amber-800 mt-0.5">
                        목표 학술지/발표처: {topic.targetVenue}
                      </p>
                    )}
                    {topic.summary && (
                      <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                        {topic.summary}
                      </p>
                    )}
                  </div>

                  {/* 진행률 바 */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-stone-500">논문·연구 진행률</span>
                      <span className="text-slate-900">
                        {topic.progress || 0}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${Math.min(100, topic.progress || 0)}%` }}
                      />
                    </div>
                  </div>

                  {/* 연결된 항목 수 요약 */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100 text-xs text-stone-600">
                    <div className="flex items-center gap-3">
                      <span>자료 {linkedResearch}건</span>
                      <span>초고 {linkedIdeas}건</span>
                      <span>남은 업무 {linkedTasks}건</span>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(topic)}
                          className="inline-flex items-center gap-1 text-amber-900 hover:underline font-semibold cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTopic(topic.id, topic.title)}
                          className="inline-flex items-center gap-1 text-rose-700 hover:underline font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          삭제
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-stone-300 px-6 py-10 text-center text-sm text-stone-500">
            아직 등록된 연구 주제가 없습니다.{' '}
            {isAdmin
              ? '오른쪽 위 [새 연구 주제 등록] 버튼으로 첫 논문·연구 프로젝트를 만들어 보세요.'
              : '열람 가능한 공개 연구 주제가 등록되면 이곳에 표시됩니다.'}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 text-left shadow-xs hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-stone-500">{label}</span>
        <Icon className="w-4 h-4 text-slate-700" />
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-stone-500 mt-1">{sub}</p>
    </button>
  );
}

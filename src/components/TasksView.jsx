import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  VISIBILITY_OPTIONS,
} from '../config/admin';
import VisibilityBadge from './VisibilityBadge';

// 후속 연구 업무를 상태별로 관리하는 화면입니다.
export default function TasksView({
  userRole,
  tasks,
  topics,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}) {
  const isAdmin = userRole === 'admin';
  const canEditTask = userRole === 'admin' || userRole === 'member';

  const [statusFilter, setStatusFilter] = useState('전체');
  const [title, setTitle] = useState('');
  const [topicTitle, setTopicTitle] = useState('일반 연구');
  const [priority, setPriority] = useState('보통');
  const [dueDate, setDueDate] = useState('');
  const [visibility, setVisibility] = useState('lab');
  const [submitting, setSubmitting] = useState(false);

  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === '전체') return true;
    return task.status === statusFilter;
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);

    try {
      await onCreateTask({
        title: title.trim(),
        topicTitle,
        priority,
        dueDate,
        visibility,
        status: '할 일',
        source: 'manual',
      });
      setTitle('');
      setDueDate('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            후속 연구 업무 관리
          </h2>
          <p className="text-sm text-stone-600 mt-1">
            AI가 도출한 후속 과제와 직접 등록한 연구 할 일을 주제별·상태별로
            관리합니다.
          </p>
        </div>

        {/* 상태 필터 버튼 */}
        <div className="flex flex-wrap gap-1.5">
          {['전체', ...TASK_STATUS_OPTIONS].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* 새 업무 추가 폼 (관리자 및 승인된 멤버 사용 가능) */}
      {canEditTask && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/70 p-4 sm:p-5 space-y-3"
        >
          <p className="text-xs font-bold text-amber-950">
            새 후속 연구 업무 추가
          </p>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 셰익스피어 1623년 퍼스트 폴리오 서문 번역 대조하기"
              className="md:col-span-2 px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            />

            <select
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            >
              <option value="일반 연구">일반 연구</option>
              {topics.map((t) => (
                <option key={t.id} value={t.title}>
                  {t.title}
                </option>
              ))}
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            >
              {TASK_PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  우선순위: {p}
                </option>
              ))}
            </select>

            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            >
              {VISIBILITY_OPTIONS.filter(
                (opt) => isAdmin || opt.value !== 'private'
              ).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              업무 추가
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs text-amber-900">
            <span>마감일(선택):</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-amber-200 bg-white text-xs"
            />
          </div>
        </form>
      )}

      {/* 업무 목록 */}
      {filteredTasks.length > 0 ? (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {task.source === 'ai' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200">
                      <Sparkles className="w-3 h-3" />
                      AI 도출 업무
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      task.priority === '높음'
                        ? 'bg-rose-100 text-rose-800'
                        : task.priority === '낮음'
                          ? 'bg-stone-100 text-stone-700'
                          : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    {task.priority || '보통'}
                  </span>
                  <span className="text-xs font-medium text-stone-500">
                    {task.topicTitle || '일반 연구'}
                  </span>
                  <VisibilityBadge visibility={task.visibility} />
                  {task.dueDate && (
                    <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                      <Calendar className="w-3.5 h-3.5" />
                      {task.dueDate}
                    </span>
                  )}
                </div>

                <h3
                  className={`text-base font-bold ${
                    task.status === '완료'
                      ? 'line-through text-stone-400'
                      : 'text-slate-900'
                  }`}
                >
                  {task.title}
                </h3>

                {task.reason && (
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {task.reason}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canEditTask ? (
                  <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1">
                    {TASK_STATUS_OPTIONS.map((statusOpt) => {
                      const active = task.status === statusOpt;
                      return (
                        <button
                          key={statusOpt}
                          type="button"
                          onClick={() =>
                            onUpdateTask(task.id, { status: statusOpt })
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'text-stone-600 hover:text-slate-900'
                          }`}
                        >
                          {statusOpt === '완료' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : statusOpt === '진행 중' ? (
                            <Clock className="w-3.5 h-3.5" />
                          ) : (
                            <Circle className="w-3.5 h-3.5" />
                          )}
                          {statusOpt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="px-3 py-1 rounded-lg bg-stone-100 text-xs font-semibold text-stone-700">
                    {task.status}
                  </span>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id, task.title)}
                    aria-label="업무 삭제"
                    className="p-2 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-stone-300 px-6 py-12 text-center text-sm text-stone-500">
          해당 상태의 후속 연구 업무가 없습니다. 상단 [연구 현황 · AI 분석]
          탭에서 AI 분석을 실행하거나 새 업무를 추가해 보세요.
        </div>
      )}
    </div>
  );
}

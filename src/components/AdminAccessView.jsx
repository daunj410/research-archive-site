import { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../config/admin';

// 관리자 전용 화면: 사용자별 미공개 자료 접근 권한 설정 및 API 키 보안 상태를 관리합니다.
export default function AdminAccessView({
  members,
  aiStatus,
  onAddMember,
  onChangeRole,
  onRemoveMember,
}) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('member');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setErrorMessage('');
    setSubmitting(true);

    try {
      await onAddMember({ email, name, role, note });
      setEmail('');
      setName('');
      setNote('');
      setRole('member');
    } catch (error) {
      setErrorMessage(
        error?.message || '사용자를 추가하지 못했습니다. 이메일을 확인하세요.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. API 키 보안 관리 현황 */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-100 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                API 키 보안 관리 (서버리스 분리 구조)
              </h2>
              <p className="text-xs text-stone-500">
                AI API 키는 브라우저 코드(src/)에 절대 저장하지 않고 Vercel
                서버 환경변수에만 안전하게 보관합니다.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
              aiStatus.configured
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}
          >
            {aiStatus.configured ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                GEMINI_API_KEY 서버 연결 완료
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                GEMINI_API_KEY 설정 필요
              </>
            )}
          </span>
        </div>

        <div className="rounded-xl bg-[#FAF8F4] border border-stone-200 p-4 text-xs sm:text-sm text-stone-700 space-y-1.5 leading-relaxed">
          <p>
            <strong>1. 브라우저 노출 차단:</strong> AI 요청은{' '}
            <code>/api/ai-analyze</code> 서버리스 함수를 거쳐 실행되므로 방문자가
            F12 개발자 도구를 열어도 Gemini API 키를 볼 수 없습니다.
          </p>
          <p>
            <strong>2. 인증된 사용자만 호출 허용:</strong> 서버에서 Firebase
            로그인 토큰을 확인한 뒤 AI 분석을 수행합니다.
          </p>
          <p>
            <strong>3. 키 등록 위치:</strong> Vercel 대시보드 → 프로젝트 →{' '}
            <strong>Settings → Environment Variables</strong>에{' '}
            <code>GEMINI_API_KEY</code>를 등록하세요.
          </p>
        </div>
      </section>

      {/* 2. 사용자별 미공개 연구자료 접근 권한 관리 */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            사용자별 접근 권한 관리 (미공개 연구자료 열람 승인)
          </h2>
          <p className="text-sm text-stone-600 mt-1">
            기본 최고 관리자(<strong>{ADMIN_EMAIL}</strong>) 외에 미공개 연구
            자료(<code>연구실 미공개</code>)를 함께 보고 AI 분석을 사용할
            공동 연구자·수강생 이메일을 등록합니다.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {errorMessage}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3"
        >
          <p className="text-xs font-bold text-amber-950">
            새 연구실 사용자 권한 추가
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Google 이메일 (예: student@gmail.com)"
              className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름 또는 직책 (예: 김철수 연구원)"
              className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"
            >
              <option value="member">연구실 멤버 (미공개 열람 + AI)</option>
              <option value="admin">공동 관리자 (전체 편집 권한)</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              권한 부여
            </button>
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="메모 (선택, 예: 2026 셰익스피어 세미나 공동 연구)"
            className="w-full px-3.5 py-2 rounded-xl border border-amber-200 bg-white text-xs"
          />
        </form>

        {/* 등록된 사용자 목록 */}
        <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-amber-50/50 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                {ADMIN_EMAIL}{' '}
                <span className="ml-1.5 text-[11px] px-2 py-0.5 rounded-full bg-amber-600 text-white font-semibold">
                  기본 최고 관리자
                </span>
              </p>
              <p className="text-xs text-stone-500">
                코드 및 Firestore 규칙에 고정된 최고 관리자 계정입니다.
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
          </div>

          {members.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-stone-500">
              아직 추가로 승인된 연구실 멤버가 없습니다. 위 입력란에서 공동
              연구자 이메일을 추가해 보세요.
            </div>
          ) : (
            members.map((member) => (
              <div
                key={member.id}
                className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {member.name}{' '}
                    <span className="font-normal text-stone-500">
                      ({member.email})
                    </span>
                  </p>
                  {member.note && (
                    <p className="text-xs text-stone-500 mt-0.5">
                      {member.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={member.role || 'member'}
                    onChange={(e) => onChangeRole(member.id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold bg-stone-50"
                  >
                    <option value="member">연구실 멤버</option>
                    <option value="admin">공동 관리자</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onRemoveMember(member.id, member.email)}
                    className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
                    aria-label="권한 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

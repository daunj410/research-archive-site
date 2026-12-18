import { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PlusCircle,
  X,
} from 'lucide-react';
import EmptyStateCard from './components/EmptyStateCard';
import Footer from './components/Footer';
import Header from './components/Header';
import IdeaCard from './components/IdeaCard';
import IdeaForm from './components/IdeaForm';
import ResearchCard from './components/ResearchCard';
import ResearchForm from './components/ResearchForm';
import SearchAndTagFilter from './components/SearchAndTagFilter';
import { isAdminUser } from './config/admin';
import {
  initialContentIdeas,
  initialResearchItems,
} from './data/sampleData';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
} from './firebase';
import {
  createContentIdea,
  createResearchItem,
  deleteContentIdea,
  deleteResearchItem,
  getFriendlyFirestoreError,
  seedSampleContentIdeas,
  seedSampleResearchItems,
  subscribeContentIdeas,
  subscribeResearchItems,
  updateContentIdea,
  updateResearchItem,
} from './services/archiveService';

// 전체 화면의 Google 로그인 상태, 관리자 권한, Firestore 실시간 데이터를 조율합니다.
export default function App() {
  // 현재 보고 있는 탭 ('research': 연구 자료, 'ideas': 콘텐츠 초고·아이디어)
  const [activeTab, setActiveTab] = useState('research');

  // Firebase Auth 로그인 상태
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthBusy, setIsAuthBusy] = useState(false);

  // 지정된 관리자 이메일과 일치할 때만 true가 됩니다.
  const isAdmin = isAdminUser(currentUser);

  // Firestore에서 불러온 연구 자료 목록과 콘텐츠 아이디어 목록
  const [researchItems, setResearchItems] = useState([]);
  const [contentIdeas, setContentIdeas] = useState([]);
  const [researchLoading, setResearchLoading] = useState(true);
  const [ideasLoading, setIdeasLoading] = useState(true);

  // 연결 오류 및 사용자 안내 메시지 배너
  const [errorBanner, setErrorBanner] = useState('');
  const [successBanner, setSuccessBanner] = useState('');

  // 저장·삭제 진행 상태 (중복 제출 방지용)
  const [isSavingResearch, setIsSavingResearch] = useState(false);
  const [isSavingIdea, setIsSavingIdea] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // 검색어와 선택된 태그 상태
  const [researchSearch, setResearchSearch] = useState('');
  const [researchTag, setResearchTag] = useState('전체');
  const [ideaSearch, setIdeaSearch] = useState('');
  const [ideaTag, setIdeaTag] = useState('전체');

  // 관리자 폼 열림 여부 및 수정 대상 상태
  const [showResearchForm, setShowResearchForm] = useState(false);
  const [editingResearch, setEditingResearch] = useState(null);
  const [editingIdea, setEditingIdea] = useState(null);

  // 1. Firebase Google 로그인 상태 변화를 실시간으로 감지합니다.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      setErrorBanner(
        'src/firebase.js에 Firebase 설정값(firebaseConfig)이 아직 입력되지 않았습니다.'
      );
      return;
    }

    const loadingTimeout = window.setTimeout(() => {
      setAuthLoading(false);
    }, 2500);

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      (user) => {
        window.clearTimeout(loadingTimeout);
        setCurrentUser(user);
        setAuthLoading(false);

        // 로그아웃되거나 비관리자 계정으로 바뀌면 열려 있던 관리자 폼을 닫습니다.
        if (!isAdminUser(user)) {
          setShowResearchForm(false);
          setEditingResearch(null);
          setEditingIdea(null);
        }
      },
      () => {
        window.clearTimeout(loadingTimeout);
        setAuthLoading(false);
      }
    );

    return () => {
      window.clearTimeout(loadingTimeout);
      unsubscribeAuth();
    };
  }, []);

  // 2. Firestore의 연구 자료 및 아이디어 컬렉션을 실시간 구독합니다.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setResearchLoading(false);
      setIdeasLoading(false);
      return;
    }

    const unsubscribeResearch = subscribeResearchItems(
      (items) => {
        setResearchItems(items);
        setResearchLoading(false);
      },
      (error) => {
        setResearchLoading(false);
        setErrorBanner(getFriendlyFirestoreError(error));
      }
    );

    const unsubscribeIdeas = subscribeContentIdeas(
      (items) => {
        setContentIdeas(items);
        setIdeasLoading(false);
      },
      (error) => {
        setIdeasLoading(false);
        setErrorBanner(getFriendlyFirestoreError(error));
      }
    );

    return () => {
      unsubscribeResearch();
      unsubscribeIdeas();
    };
  }, []);

  // 성공 알림 배너를 잠깐 보여 준 뒤 자동으로 닫습니다.
  const showSuccessMessage = (message) => {
    setErrorBanner('');
    setSuccessBanner(message);
    window.setTimeout(() => {
      setSuccessBanner((current) => (current === message ? '' : current));
    }, 3500);
  };

  // Google 팝업 로그인 처리
  const handleGoogleLogin = async () => {
    if (isAuthBusy) return;
    setIsAuthBusy(true);
    setErrorBanner('');

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (isAdminUser(result.user)) {
        showSuccessMessage('관리자 Google 계정으로 로그인되었습니다.');
      } else {
        showSuccessMessage(
          'Google 계정으로 로그인되었습니다. (공개 열람 전용 계정)'
        );
      }
    } catch (error) {
      if (error?.code === 'auth/popup-closed-by-user') {
        setErrorBanner('Google 로그인 창이 닫혀 로그인이 취소되었습니다.');
      } else if (error?.code === 'auth/unauthorized-domain') {
        setErrorBanner(
          '현재 웹사이트 주소가 Firebase 승인된 도메인(Authorized domains)에 등록되어 있지 않습니다. Firebase 콘솔에서 이 도메인을 추가해 주세요.'
        );
      } else {
        setErrorBanner(
          'Google 로그인 중 오류가 발생했습니다. 브라우저 팝업 차단을 해제한 뒤 다시 시도해 주세요.'
        );
      }
    } finally {
      setIsAuthBusy(false);
    }
  };

  // 로그아웃 처리
  const handleLogout = async () => {
    if (isAuthBusy) return;
    setIsAuthBusy(true);
    setErrorBanner('');

    try {
      await signOut(auth);
      showSuccessMessage('안전하게 로그아웃되었습니다.');
    } catch {
      setErrorBanner('로그아웃 중 문제가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsAuthBusy(false);
    }
  };

  // 연구 자료 고유 태그 목록
  const researchTags = useMemo(() => {
    const allTags = researchItems.flatMap((item) => item.tags || []);
    return [...new Set(allTags)];
  }, [researchItems]);

  // 콘텐츠 아이디어 고유 태그 목록
  const ideaTags = useMemo(() => {
    const allTags = contentIdeas.flatMap((item) => item.tags || []);
    return [...new Set(allTags)];
  }, [contentIdeas]);

  // 연구 자료 검색 및 태그 필터링
  const filteredResearchItems = useMemo(() => {
    const keyword = researchSearch.trim().toLowerCase();
    return researchItems.filter((item) => {
      const matchesTag =
        researchTag === '전체' || (item.tags || []).includes(researchTag);
      if (!matchesTag) return false;
      if (!keyword) return true;

      const haystack = [
        item.title,
        item.summary,
        item.category,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }, [researchItems, researchSearch, researchTag]);

  // 콘텐츠 아이디어 검색 및 태그 필터링
  const filteredIdeas = useMemo(() => {
    const keyword = ideaSearch.trim().toLowerCase();
    return contentIdeas.filter((idea) => {
      const matchesTag =
        ideaTag === '전체' || (idea.tags || []).includes(ideaTag);
      if (!matchesTag) return false;
      if (!keyword) return true;

      const haystack = [
        idea.title,
        idea.summary,
        idea.draftContent,
        idea.format,
        idea.status,
        ...(idea.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }, [contentIdeas, ideaSearch, ideaTag]);

  // 연구 자료 Firestore 추가/수정 (관리자 전용)
  const handleSaveResearch = async (formData) => {
    if (!isAdmin || isSavingResearch) return;
    setIsSavingResearch(true);
    setErrorBanner('');

    try {
      if (formData.id) {
        await updateResearchItem(formData.id, formData);
        showSuccessMessage('연구 자료 수정 내용이 Firestore에 저장되었습니다.');
      } else {
        await createResearchItem(formData, currentUser?.email);
        showSuccessMessage('새 연구 자료가 Firestore에 등록되었습니다.');
      }
      setEditingResearch(null);
      setShowResearchForm(false);
    } catch (error) {
      const friendly = getFriendlyFirestoreError(error);
      setErrorBanner(friendly);
      throw new Error(friendly);
    } finally {
      setIsSavingResearch(false);
    }
  };

  // 연구 자료 Firestore 삭제 (관리자 전용)
  const handleDeleteResearch = async (id, title) => {
    if (!isAdmin || deletingId) return;
    const confirmed = window.confirm(
      `「${title}」 연구 자료를 Firestore에서 삭제할까요?`
    );
    if (!confirmed) return;

    setDeletingId(id);
    setErrorBanner('');

    try {
      await deleteResearchItem(id);
      if (editingResearch?.id === id) {
        setEditingResearch(null);
        setShowResearchForm(false);
      }
      showSuccessMessage('연구 자료가 삭제되었습니다.');
    } catch (error) {
      setErrorBanner(getFriendlyFirestoreError(error));
    } finally {
      setDeletingId(null);
    }
  };

  // 콘텐츠 아이디어 Firestore 추가/수정 (관리자 전용)
  const handleSaveIdea = async (formData) => {
    if (!isAdmin || isSavingIdea) return;
    setIsSavingIdea(true);
    setErrorBanner('');

    try {
      if (formData.id) {
        await updateContentIdea(formData.id, formData);
        showSuccessMessage('콘텐츠 초고 수정 내용이 Firestore에 저장되었습니다.');
      } else {
        await createContentIdea(formData, currentUser?.email);
        showSuccessMessage('새 콘텐츠 아이디어가 Firestore에 저장되었습니다.');
      }
      setEditingIdea(null);
    } catch (error) {
      const friendly = getFriendlyFirestoreError(error);
      setErrorBanner(friendly);
      throw new Error(friendly);
    } finally {
      setIsSavingIdea(false);
    }
  };

  // 콘텐츠 아이디어 Firestore 삭제 (관리자 전용)
  const handleDeleteIdea = async (id, title) => {
    if (!isAdmin || deletingId) return;
    const confirmed = window.confirm(
      `「${title}」 콘텐츠 아이디어를 Firestore에서 삭제할까요?`
    );
    if (!confirmed) return;

    setDeletingId(id);
    setErrorBanner('');

    try {
      await deleteContentIdea(id);
      if (editingIdea?.id === id) {
        setEditingIdea(null);
      }
      showSuccessMessage('콘텐츠 아이디어가 삭제되었습니다.');
    } catch (error) {
      setErrorBanner(getFriendlyFirestoreError(error));
    } finally {
      setDeletingId(null);
    }
  };

  // 빈 Firestore에 영문학 샘플 데이터를 한 번에 채워 넣는 관리자 도우미
  const handleSeedSamples = async (target) => {
    if (!isAdmin || isSeeding) return;
    setIsSeeding(true);
    setErrorBanner('');

    try {
      if (target === 'research') {
        await seedSampleResearchItems(
          initialResearchItems,
          currentUser?.email
        );
        showSuccessMessage('영문학 샘플 연구 자료 5건이 Firestore에 저장되었습니다.');
      } else {
        await seedSampleContentIdeas(initialContentIdeas, currentUser?.email);
        showSuccessMessage(
          '샘플 콘텐츠 초고·아이디어 4건이 Firestore에 저장되었습니다.'
        );
      }
    } catch (error) {
      setErrorBanner(getFriendlyFirestoreError(error));
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentUser={currentUser}
        isAdmin={isAdmin}
        authLoading={authLoading}
        isAuthBusy={isAuthBusy}
        onGoogleLogin={handleGoogleLogin}
        onLogout={handleLogout}
        researchCount={researchItems.length}
        ideaCount={contentIdeas.length}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Firestore 연결/권한 오류 안내 배너 */}
        {errorBanner && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-900 flex items-start justify-between gap-3 shadow-xs"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{errorBanner}</p>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              aria-label="오류 알림 닫기"
              className="p-1 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 저장/로그인 성공 안내 배너 */}
        {successBanner && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="font-medium">{successBanner}</p>
            </div>
            <button
              type="button"
              onClick={() => setSuccessBanner('')}
              aria-label="알림 닫기"
              className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= 1. 연구 자료 아카이브 화면 ================= */}
        {activeTab === 'research' && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  연구 자료 아카이브
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  논문 요약, Google Drive 참고 파일, 디지털 인문학 원문 링크를
                  주제별 태그로 정리해 두는 공개 아카이브입니다.
                </p>
              </div>

              {/* 관리자 이메일로 로그인했을 때만 등록 버튼 표시 */}
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingResearch(null);
                    setShowResearchForm((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition shadow-xs self-start sm:self-auto cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  {showResearchForm && !editingResearch
                    ? '작성 창 닫기'
                    : '새 연구 자료 등록'}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full self-start sm:self-auto">
                  공개 열람 영역 · 누구나 자료를 볼 수 있습니다
                </span>
              )}
            </div>

            {/* 관리자 전용 연구 자료 등록/수정 폼 */}
            {isAdmin && (showResearchForm || editingResearch) && (
              <ResearchForm
                editingItem={editingResearch}
                isSubmitting={isSavingResearch}
                onSave={handleSaveResearch}
                onCancel={() => {
                  setShowResearchForm(false);
                  setEditingResearch(null);
                }}
              />
            )}

            {/* 검색 및 태그 필터 */}
            <SearchAndTagFilter
              searchQuery={researchSearch}
              onSearchChange={setResearchSearch}
              selectedTag={researchTag}
              onSelectTag={setResearchTag}
              availableTags={researchTags}
              totalCount={researchItems.length}
              filteredCount={filteredResearchItems.length}
              placeholder="논문 제목, 요약 내용, 태그로 검색해 보세요 (예: 셰익스피어, 모더니즘)"
            />

            {/* 불러오는 중 / 연구 자료 목록 / 빈 상태 카드 */}
            {researchLoading ? (
              <div className="bg-white rounded-2xl border border-stone-200 px-6 py-16 flex flex-col items-center justify-center text-stone-500 gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-slate-700" />
                <p className="text-sm">
                  Firestore에서 연구 자료를 불러오는 중입니다...
                </p>
              </div>
            ) : filteredResearchItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredResearchItems.map((item) => (
                  <ResearchCard
                    key={item.id}
                    item={item}
                    isAdmin={isAdmin}
                    deletingId={deletingId}
                    onSelectTag={setResearchTag}
                    onEdit={(target) => {
                      setEditingResearch(target);
                      setShowResearchForm(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onDelete={handleDeleteResearch}
                  />
                ))}
              </div>
            ) : (
              <EmptyStateCard
                title={
                  researchItems.length === 0
                    ? '아직 저장된 연구 자료가 없습니다'
                    : '조건에 맞는 연구 자료를 찾지 못했습니다'
                }
                description={
                  researchItems.length === 0
                    ? isAdmin
                      ? '오른쪽 위 [새 연구 자료 등록] 버튼으로 첫 자료를 올리거나, 아래 버튼으로 영문학 샘플 자료 5건을 Firestore에 바로 채워 넣을 수 있습니다.'
                      : '관리자가 첫 번째 연구 자료를 등록하면 이곳에 공개됩니다.'
                    : '다른 검색어를 입력하거나 선택한 태그 필터를 초기화해 보세요.'
                }
                actionLabel={
                  researchItems.length === 0
                    ? isAdmin
                      ? isSeeding
                        ? '샘플 자료 저장 중...'
                        : '영문학 샘플 자료 5건 Firestore에 채우기'
                      : null
                    : '검색·태그 필터 초기화'
                }
                actionDisabled={isSeeding}
                onAction={
                  researchItems.length === 0
                    ? isAdmin
                      ? () => handleSeedSamples('research')
                      : null
                    : () => {
                        setResearchSearch('');
                        setResearchTag('전체');
                      }
                }
              />
            )}
          </>
        )}

        {/* ================= 2. 콘텐츠 초고 & 아이디어 화면 ================= */}
        {activeTab === 'ideas' && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  콘텐츠 초고 &amp; 아이디어 노트
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  교양 특강 원고, 블로그 연재, 세미나 발제문 아이디어를
                  Firestore에 저장하고 계속 다듬는 공간입니다.
                </p>
              </div>

              {!isAdmin && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full self-start sm:self-auto">
                  공개 열람 영역 · 작성·수정은 관리자 로그인 후 가능합니다
                </span>
              )}
            </div>

            {/* 관리자 이메일 로그인 시에만 나타나는 초고·아이디어 작성/수정 폼 */}
            {isAdmin && (
              <IdeaForm
                editingIdea={editingIdea}
                isSubmitting={isSavingIdea}
                onSave={handleSaveIdea}
                onCancelEdit={() => setEditingIdea(null)}
              />
            )}

            {/* 검색 및 태그 필터 */}
            <SearchAndTagFilter
              searchQuery={ideaSearch}
              onSearchChange={setIdeaSearch}
              selectedTag={ideaTag}
              onSelectTag={setIdeaTag}
              availableTags={ideaTags}
              totalCount={contentIdeas.length}
              filteredCount={filteredIdeas.length}
              placeholder="아이디어 제목, 초고 메모, 콘텐츠 형식으로 검색해 보세요 (예: 특강, 번역)"
            />

            {/* 불러오는 중 / 아이디어 목록 / 빈 상태 카드 */}
            {ideasLoading ? (
              <div className="bg-white rounded-2xl border border-stone-200 px-6 py-16 flex flex-col items-center justify-center text-stone-500 gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-slate-700" />
                <p className="text-sm">
                  Firestore에서 콘텐츠 아이디어를 불러오는 중입니다...
                </p>
              </div>
            ) : filteredIdeas.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredIdeas.map((idea) => (
                  <IdeaCard
                    key={idea.id}
                    idea={idea}
                    isAdmin={isAdmin}
                    deletingId={deletingId}
                    onSelectTag={setIdeaTag}
                    onEdit={(target) => {
                      setEditingIdea(target);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onDelete={handleDeleteIdea}
                  />
                ))}
              </div>
            ) : (
              <EmptyStateCard
                title={
                  contentIdeas.length === 0
                    ? '아직 저장된 콘텐츠 아이디어가 없습니다'
                    : '조건에 맞는 콘텐츠 아이디어를 찾지 못했습니다'
                }
                description={
                  contentIdeas.length === 0
                    ? isAdmin
                      ? '위 작성 폼에서 새 아이디어를 바로 저장하거나, 아래 버튼으로 샘플 아이디어 4건을 Firestore에 채워 넣을 수 있습니다.'
                      : '관리자가 첫 번째 콘텐츠 아이디어를 기록하면 이곳에 공개됩니다.'
                    : '검색어나 태그 선택을 초기화하면 전체 아이디어 노트를 다시 볼 수 있습니다.'
                }
                actionLabel={
                  contentIdeas.length === 0
                    ? isAdmin
                      ? isSeeding
                        ? '샘플 아이디어 저장 중...'
                        : '샘플 아이디어 4건 Firestore에 채우기'
                      : null
                    : '검색·태그 필터 초기화'
                }
                actionDisabled={isSeeding}
                onAction={
                  contentIdeas.length === 0
                    ? isAdmin
                      ? () => handleSeedSamples('ideas')
                      : null
                    : () => {
                        setIdeaSearch('');
                        setIdeaTag('전체');
                      }
                }
              />
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

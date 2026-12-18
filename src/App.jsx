import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PlusCircle,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import AdminAccessView from './components/AdminAccessView';
import AiDraftModal from './components/AiDraftModal';
import DashboardView from './components/DashboardView';
import EmptyStateCard from './components/EmptyStateCard';
import Footer from './components/Footer';
import Header from './components/Header';
import IdeaCard from './components/IdeaCard';
import IdeaForm from './components/IdeaForm';
import ResearchCard from './components/ResearchCard';
import ResearchForm from './components/ResearchForm';
import SearchAndTagFilter from './components/SearchAndTagFilter';
import TasksView from './components/TasksView';
import TtsPlayerModal from './components/TtsPlayerModal';
import {
  canViewItem,
  isAdminUser,
  resolveUserRole,
} from './config/admin';
import { initialContentIdeas, initialResearchItems } from './data/sampleData';
import { auth, googleProvider, isFirebaseConfigured } from './firebase';
import {
  checkAiServerStatus,
  requestAiResearchAnalysis,
} from './services/aiService';
import {
  addLabMember,
  createContentIdea,
  createResearchItem,
  createResearchTask,
  createResearchTopic,
  deleteContentIdea,
  deleteResearchItem,
  deleteResearchTask,
  deleteResearchTopic,
  getFriendlyFirestoreError,
  removeLabMember,
  seedSampleContentIdeas,
  seedSampleResearchItems,
  subscribeContentIdeas,
  subscribeLabMembers,
  subscribeResearchItems,
  subscribeResearchTasks,
  subscribeResearchTopics,
  updateContentIdea,
  updateLabMemberRole,
  updateResearchItem,
  updateResearchTask,
  updateResearchTopic,
} from './services/archiveService';

// '나의 연구실' 통합 웹 앱의 최상위 조율 컴포넌트입니다.
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Firebase Auth 로그인 상태
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthBusy, setIsAuthBusy] = useState(false);

  // 연구실 승인 멤버 목록 및 최종 역할 ('admin' | 'member' | 'viewer' | 'guest')
  const [labMembers, setLabMembers] = useState([]);
  const userRole = useMemo(
    () => resolveUserRole(currentUser, labMembers),
    [currentUser, labMembers]
  );
  const isAdmin = userRole === 'admin';

  // Firestore 실시간 데이터 상태
  const [topics, setTopics] = useState([]);
  const [researchItems, setResearchItems] = useState([]);
  const [contentIdeas, setContentIdeas] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  // AI 서버 상태 및 분석 결과 상태
  const [aiStatus, setAiStatus] = useState({ configured: false, reachable: false });
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // 안내 배너 상태
  const [errorBanner, setErrorBanner] = useState('');
  const [successBanner, setSuccessBanner] = useState('');

  // 저장·삭제 진행 상태
  const [isSavingResearch, setIsSavingResearch] = useState(false);
  const [isSavingIdea, setIsSavingIdea] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // 검색어 및 태그 필터
  const [researchSearch, setResearchSearch] = useState('');
  const [researchTag, setResearchTag] = useState('전체');
  const [ideaSearch, setIdeaSearch] = useState('');
  const [ideaTag, setIdeaTag] = useState('전체');

  // 관리자 폼 및 AI 초고·TTS 모달 상태
  const [showResearchForm, setShowResearchForm] = useState(false);
  const [editingResearch, setEditingResearch] = useState(null);
  const [editingIdea, setEditingIdea] = useState(null);
  const [showAiDraftModal, setShowAiDraftModal] = useState(false);
  const [ttsModal, setTtsModal] = useState({
    isOpen: false,
    title: 'AI 음성 낭독 (TTS)',
    text: '',
  });

  // 1. 서버리스 AI API 키 설정 여부 확인
  useEffect(() => {
    checkAiServerStatus().then(setAiStatus);
  }, []);

  // 2. Firebase Auth 로그인 상태 구독
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setDataLoading(false);
      return;
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        setLabMembers([]);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // 3. 로그인한 사용자의 연구실 멤버 권한 조회
  useEffect(() => {
    if (!isFirebaseConfigured || !currentUser?.email) {
      setLabMembers([]);
      return;
    }

    const isBaseAdmin = isAdminUser(currentUser);
    const unsubscribeMembers = subscribeLabMembers(
      currentUser.email,
      isBaseAdmin,
      (members) => setLabMembers(members),
      () => {
        // 규칙 미적용 등으로 멤버 조회 실패 시 기본 역할로 안전하게 폴백
        setLabMembers([]);
      }
    );

    return () => unsubscribeMembers();
  }, [currentUser]);

  // 4. 현재 사용자 역할(userRole)에 맞춰 Firestore 데이터 실시간 구독
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    let pendingLoads = 4;
    const markLoaded = () => {
      pendingLoads -= 1;
      if (pendingLoads <= 0) setDataLoading(false);
    };

    const unsubTopics = subscribeResearchTopics(
      userRole,
      (items) => {
        setTopics(items);
        markLoaded();
      },
      (error) => {
        markLoaded();
        setErrorBanner(getFriendlyFirestoreError(error));
      }
    );

    const unsubResearch = subscribeResearchItems(
      userRole,
      (items) => {
        setResearchItems(items);
        markLoaded();
      },
      (error) => {
        markLoaded();
        setErrorBanner(getFriendlyFirestoreError(error));
      }
    );

    const unsubIdeas = subscribeContentIdeas(
      userRole,
      (items) => {
        setContentIdeas(items);
        markLoaded();
      },
      (error) => {
        markLoaded();
        setErrorBanner(getFriendlyFirestoreError(error));
      }
    );

    const unsubTasks = subscribeResearchTasks(
      userRole,
      (items) => {
        setTasks(items);
        markLoaded();
      },
      (error) => {
        markLoaded();
        setErrorBanner(getFriendlyFirestoreError(error));
      }
    );

    return () => {
      unsubTopics();
      unsubResearch();
      unsubIdeas();
      unsubTasks();
    };
  }, [userRole]);

  // 권한이 변경되어 admin 탭에 있을 수 없는 경우 대시보드로 이동
  useEffect(() => {
    if (!isAdmin && activeTab === 'admin') {
      setActiveTab('dashboard');
    }
  }, [isAdmin, activeTab]);

  const showSuccessMessage = (message) => {
    setErrorBanner('');
    setSuccessBanner(message);
    window.setTimeout(() => {
      setSuccessBanner((current) => (current === message ? '' : current));
    }, 3500);
  };

  // Google 로그인/로그아웃
  const handleGoogleLogin = async () => {
    if (isAuthBusy) return;
    setIsAuthBusy(true);
    setErrorBanner('');

    try {
      await signInWithPopup(auth, googleProvider);
      showSuccessMessage('Google 계정으로 로그인되었습니다.');
    } catch (error) {
      if (error?.code === 'auth/popup-closed-by-user') {
        setErrorBanner('Google 로그인 창이 닫혀 로그인이 취소되었습니다.');
      } else if (error?.code === 'auth/unauthorized-domain') {
        setErrorBanner(
          '현재 웹사이트 주소가 Firebase 승인된 도메인(Authorized domains)에 등록되어 있지 않습니다.'
        );
      } else {
        setErrorBanner(
          'Google 로그인 중 오류가 발생했습니다. 팝업 차단을 확인한 뒤 다시 시도해 주세요.'
        );
      }
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (isAuthBusy) return;
    setIsAuthBusy(true);
    try {
      await signOut(auth);
      setAiResult(null);
      showSuccessMessage('안전하게 로그아웃되었습니다.');
    } catch {
      setErrorBanner('로그아웃 중 문제가 발생했습니다.');
    } finally {
      setIsAuthBusy(false);
    }
  };

  // 권한에 따라 필터링된 가시 항목(이중 방어)
  const visibleResearch = useMemo(
    () =>
      researchItems.filter((item) =>
        canViewItem(item.visibility || 'public', userRole)
      ),
    [researchItems, userRole]
  );

  const visibleIdeas = useMemo(
    () =>
      contentIdeas.filter((item) =>
        canViewItem(item.visibility || 'public', userRole)
      ),
    [contentIdeas, userRole]
  );

  const researchTags = useMemo(
    () => [...new Set(visibleResearch.flatMap((item) => item.tags || []))],
    [visibleResearch]
  );

  const ideaTags = useMemo(
    () => [...new Set(visibleIdeas.flatMap((item) => item.tags || []))],
    [visibleIdeas]
  );

  const filteredResearchItems = useMemo(() => {
    const keyword = researchSearch.trim().toLowerCase();
    return visibleResearch.filter((item) => {
      const matchesTag =
        researchTag === '전체' || (item.tags || []).includes(researchTag);
      if (!matchesTag) return false;
      if (!keyword) return true;
      return [item.title, item.summary, item.category, item.topicTitle, ...(item.tags || [])]
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
  }, [visibleResearch, researchSearch, researchTag]);

  const filteredIdeas = useMemo(() => {
    const keyword = ideaSearch.trim().toLowerCase();
    return visibleIdeas.filter((idea) => {
      const matchesTag =
        ideaTag === '전체' || (idea.tags || []).includes(ideaTag);
      if (!matchesTag) return false;
      if (!keyword) return true;
      return [
        idea.title,
        idea.summary,
        idea.draftContent,
        idea.format,
        idea.status,
        idea.topicTitle,
        ...(idea.tags || []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
  }, [visibleIdeas, ideaSearch, ideaTag]);

  // AI 분석 실행
  const handleRunAiAnalysis = async (focusTopicTitle) => {
    if (aiLoading) return;
    setAiLoading(true);
    setAiError('');

    try {
      const isSpecific =
        focusTopicTitle && focusTopicTitle !== '전체 연구실 통합 분석';
      const targetTopics = isSpecific
        ? topics.filter((t) => t.title === focusTopicTitle)
        : topics;
      const targetResearch = isSpecific
        ? visibleResearch.filter((r) => r.topicTitle === focusTopicTitle)
        : visibleResearch;
      const targetIdeas = isSpecific
        ? visibleIdeas.filter((i) => i.topicTitle === focusTopicTitle)
        : visibleIdeas;
      const targetTasks = isSpecific
        ? tasks.filter((t) => t.topicTitle === focusTopicTitle)
        : tasks;

      const result = await requestAiResearchAnalysis({
        focusTopicTitle,
        topics: targetTopics.length ? targetTopics : topics,
        researchItems: targetResearch.length ? targetResearch : visibleResearch,
        contentIdeas: targetIdeas.length ? targetIdeas : visibleIdeas,
        existingTasks: targetTasks,
      });

      setAiResult(result);
      showSuccessMessage('AI 연구 분석과 후속 업무 도출이 완료되었습니다.');
    } catch (error) {
      setAiError(error?.message || 'AI 분석 중 오류가 발생했습니다.');
    } finally {
      setAiLoading(false);
    }
  };

  // 연구 주제 CRUD
  const handleSaveTopic = async (topicData) => {
    if (!isAdmin) return;
    if (topicData.id) {
      await updateResearchTopic(topicData.id, topicData);
      showSuccessMessage('연구 주제 현황이 수정되었습니다.');
    } else {
      await createResearchTopic(topicData, currentUser?.email);
      showSuccessMessage('새 연구 주제가 등록되었습니다.');
    }
  };

  const handleDeleteTopic = async (id, title) => {
    if (!isAdmin) return;
    if (!window.confirm(`「${title}」 연구 주제를 삭제할까요?`)) return;
    await deleteResearchTopic(id);
    showSuccessMessage('연구 주제가 삭제되었습니다.');
  };

  // 연구 자료 CRUD
  const handleSaveResearch = async (formData) => {
    if (!isAdmin || isSavingResearch) return;
    setIsSavingResearch(true);
    try {
      if (formData.id) {
        await updateResearchItem(formData.id, formData);
        showSuccessMessage('연구 자료가 수정되었습니다.');
      } else {
        await createResearchItem(formData, currentUser?.email);
        showSuccessMessage('새 연구 자료가 등록되었습니다.');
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

  const handleDeleteResearch = async (id, title) => {
    if (!isAdmin || deletingId) return;
    if (!window.confirm(`「${title}」 연구 자료를 삭제할까요?`)) return;
    setDeletingId(id);
    try {
      await deleteResearchItem(id);
      showSuccessMessage('연구 자료가 삭제되었습니다.');
    } catch (error) {
      setErrorBanner(getFriendlyFirestoreError(error));
    } finally {
      setDeletingId(null);
    }
  };

  // 논문·콘텐츠 초고 CRUD
  const handleSaveIdea = async (formData) => {
    if (!isAdmin || isSavingIdea) return;
    setIsSavingIdea(true);
    try {
      if (formData.id) {
        await updateContentIdea(formData.id, formData);
        showSuccessMessage('논문·콘텐츠 초고가 수정되었습니다.');
      } else {
        await createContentIdea(formData, currentUser?.email);
        showSuccessMessage('새 논문·콘텐츠 초고가 저장되었습니다.');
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

  const handleDeleteIdea = async (id, title) => {
    if (!isAdmin || deletingId) return;
    if (!window.confirm(`「${title}」 초고를 삭제할까요?`)) return;
    setDeletingId(id);
    try {
      await deleteContentIdea(id);
      showSuccessMessage('초고가 삭제되었습니다.');
    } catch (error) {
      setErrorBanner(getFriendlyFirestoreError(error));
    } finally {
      setDeletingId(null);
    }
  };

  // 후속 연구 업무 CRUD
  const handleCreateTask = async (taskData) => {
    await createResearchTask(taskData, currentUser?.email);
    showSuccessMessage('후속 연구 업무가 추가되었습니다.');
  };

  const handleUpdateTask = async (id, updates) => {
    await updateResearchTask(id, updates);
  };

  const handleDeleteTask = async (id, title) => {
    if (!isAdmin) return;
    if (!window.confirm(`「${title}」 업무를 삭제할까요?`)) return;
    await deleteResearchTask(id);
    showSuccessMessage('연구 업무가 삭제되었습니다.');
  };

  // 멤버 권한 관리 CRUD
  const handleAddMember = async (memberData) => {
    if (!isAdmin) return;
    await addLabMember(memberData, currentUser?.email);
    showSuccessMessage(`${memberData.email} 계정에 연구실 접근 권한을 부여했습니다.`);
  };

  const handleChangeMemberRole = async (id, nextRole) => {
    if (!isAdmin) return;
    await updateLabMemberRole(id, nextRole);
    showSuccessMessage('사용자 역할이 변경되었습니다.');
  };

  const handleRemoveMember = async (id, email) => {
    if (!isAdmin) return;
    if (!window.confirm(`${email} 계정의 연구실 접근 권한을 해제할까요?`)) return;
    await removeLabMember(id);
    showSuccessMessage('접근 권한이 해제되었습니다.');
  };

  // 샘플 데이터 일괄 채우기
  const handleSeedSamples = async (target) => {
    if (!isAdmin || isSeeding) return;
    setIsSeeding(true);
    try {
      if (target === 'research') {
        await seedSampleResearchItems(initialResearchItems, currentUser?.email);
        showSuccessMessage('영문학 샘플 연구 자료 5건이 저장되었습니다.');
      } else {
        await seedSampleContentIdeas(initialContentIdeas, currentUser?.email);
        showSuccessMessage('샘플 초고·아이디어 4건이 저장되었습니다.');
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
        userRole={userRole}
        isAuthBusy={isAuthBusy}
        onGoogleLogin={handleGoogleLogin}
        onLogout={handleLogout}
        counts={{
          topics: topics.length,
          research: visibleResearch.length,
          ideas: visibleIdeas.length,
          openTasks: tasks.filter((t) => t.status !== '완료').length,
          members: labMembers.length + 1,
        }}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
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
              className="p-1 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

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
              className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {dataLoading && activeTab === 'dashboard' ? (
          <div className="bg-white rounded-2xl border border-stone-200 px-6 py-16 flex flex-col items-center justify-center text-stone-500 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-slate-700" />
            <p className="text-sm">연구실 데이터를 불러오는 중입니다...</p>
          </div>
        ) : null}

        {/* 1. 연구 현황 대시보드 & AI 분석 */}
        {activeTab === 'dashboard' && !dataLoading && (
          <DashboardView
            userRole={userRole}
            topics={topics}
            researchItems={visibleResearch}
            contentIdeas={visibleIdeas}
            tasks={tasks}
            aiStatus={aiStatus}
            aiResult={aiResult}
            aiLoading={aiLoading}
            aiError={aiError}
            onRunAiAnalysis={handleRunAiAnalysis}
            onAddSuggestedTask={handleCreateTask}
            onSaveTopic={handleSaveTopic}
            onDeleteTopic={handleDeleteTopic}
            onNavigateTab={setActiveTab}
          />
        )}

        {/* 2. 연구 자료 */}
        {activeTab === 'research' && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  연구 자료 아카이브
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  공개 연구 자료와 승인된 연구실 미공개 자료를 구분해 관리합니다.
                </p>
              </div>

              {isAdmin && (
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
              )}
            </div>

            {isAdmin && (showResearchForm || editingResearch) && (
              <ResearchForm
                editingItem={editingResearch}
                topics={topics}
                isSubmitting={isSavingResearch}
                onSave={handleSaveResearch}
                onCancel={() => {
                  setShowResearchForm(false);
                  setEditingResearch(null);
                }}
              />
            )}

            <SearchAndTagFilter
              searchQuery={researchSearch}
              onSearchChange={setResearchSearch}
              selectedTag={researchTag}
              onSelectTag={setResearchTag}
              availableTags={researchTags}
              totalCount={visibleResearch.length}
              filteredCount={filteredResearchItems.length}
              placeholder="제목, 주제, 요약, 태그로 검색해 보세요"
            />

            {filteredResearchItems.length > 0 ? (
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
                    onSpeak={(target) =>
                      setTtsModal({
                        isOpen: true,
                        title: `음성 낭독: ${target.title}`,
                        text: `${target.title}.\n\n${target.summary || ''}`,
                      })
                    }
                  />
                ))}
              </div>
            ) : (
              <EmptyStateCard
                title={
                  visibleResearch.length === 0
                    ? '열람 가능한 연구 자료가 아직 없습니다'
                    : '조건에 맞는 연구 자료를 찾지 못했습니다'
                }
                description={
                  visibleResearch.length === 0
                    ? isAdmin
                      ? '새 연구 자료를 등록하거나 영문학 샘플 자료 5건을 바로 채워 넣을 수 있습니다.'
                      : '공개 연구 자료가 등록되거나 연구실 멤버 권한이 부여되면 자료가 표시됩니다.'
                    : '검색어나 태그 필터를 초기화해 보세요.'
                }
                actionLabel={
                  visibleResearch.length === 0
                    ? isAdmin
                      ? isSeeding
                        ? '샘플 자료 저장 중...'
                        : '영문학 샘플 자료 5건 Firestore에 채우기'
                      : null
                    : '검색·태그 필터 초기화'
                }
                actionDisabled={isSeeding}
                onAction={
                  visibleResearch.length === 0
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

        {/* 3. 논문·콘텐츠 초고 */}
        {activeTab === 'ideas' && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  논문·콘텐츠 초고 &amp; 아이디어 노트
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  연구 아이디어와 논문 집필 초고를 주제별로 연결하고 공개 범위를
                  지정합니다.
                </p>
              </div>

              {isAdmin && (
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() =>
                      setTtsModal({
                        isOpen: true,
                        title: 'AI 음성 낭독 스튜디오 (TTS)',
                        text: '',
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition shadow-xs cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    AI 음성 낭독 (TTS)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAiDraftModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition shadow-xs cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    AI 초고 생성 &amp; API 키 설정
                  </button>
                </div>
              )}
            </div>

            {isAdmin && (
              <IdeaForm
                editingIdea={editingIdea}
                topics={topics}
                isSubmitting={isSavingIdea}
                onSave={handleSaveIdea}
                onCancelEdit={() => setEditingIdea(null)}
              />
            )}

            <SearchAndTagFilter
              searchQuery={ideaSearch}
              onSearchChange={setIdeaSearch}
              selectedTag={ideaTag}
              onSelectTag={setIdeaTag}
              availableTags={ideaTags}
              totalCount={visibleIdeas.length}
              filteredCount={filteredIdeas.length}
              placeholder="제목, 초고 내용, 주제, 형식으로 검색해 보세요"
            />

            {filteredIdeas.length > 0 ? (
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
                    onSpeak={(target) =>
                      setTtsModal({
                        isOpen: true,
                        title: `음성 낭독: ${target.title}`,
                        text: `${target.title}.\n\n${target.summary || ''}\n\n${target.draftContent || ''}`,
                      })
                    }
                  />
                ))}
              </div>
            ) : (
              <EmptyStateCard
                title={
                  visibleIdeas.length === 0
                    ? '열람 가능한 초고·아이디어가 아직 없습니다'
                    : '조건에 맞는 초고·아이디어를 찾지 못했습니다'
                }
                description={
                  visibleIdeas.length === 0
                    ? isAdmin
                      ? '새 초고를 작성하거나 샘플 아이디어 4건을 채워 넣을 수 있습니다.'
                      : '공개된 노트나 연구실 권한 내 노트가 등록되면 이곳에 표시됩니다.'
                    : '검색어나 태그 선택을 초기화해 보세요.'
                }
                actionLabel={
                  visibleIdeas.length === 0
                    ? isAdmin
                      ? isSeeding
                        ? '샘플 아이디어 저장 중...'
                        : '샘플 아이디어 4건 Firestore에 채우기'
                      : null
                    : '검색·태그 필터 초기화'
                }
                actionDisabled={isSeeding}
                onAction={
                  visibleIdeas.length === 0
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

        {/* 4. 후속 연구 업무 */}
        {activeTab === 'tasks' && (
          <TasksView
            userRole={userRole}
            tasks={tasks}
            topics={topics}
            onCreateTask={handleCreateTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {/* 5. 권한·보안 관리 (관리자 전용) */}
        {activeTab === 'admin' && isAdmin && (
          <AdminAccessView
            members={labMembers}
            aiStatus={aiStatus}
            onAddMember={handleAddMember}
            onChangeRole={handleChangeMemberRole}
            onRemoveMember={handleRemoveMember}
          />
        )}
      </main>

      <Footer />

      {/* 관리자 전용 AI 초고 생성 및 Gemini API 키(localStorage) 설정 모달 */}
      {isAdmin && (
        <AiDraftModal
          isOpen={showAiDraftModal}
          onClose={() => setShowAiDraftModal(false)}
          topics={topics}
          researchItems={visibleResearch}
          onSaveToFirestore={handleSaveIdea}
        />
      )}

      {/* 관리자 전용 gemini-3.8-flash-tts 음성 낭독 모달 */}
      {isAdmin && (
        <TtsPlayerModal
          isOpen={ttsModal.isOpen}
          initialTitle={ttsModal.title}
          initialText={ttsModal.text}
          onClose={() =>
            setTtsModal((prev) => ({
              ...prev,
              isOpen: false,
            }))
          }
          onOpenApiKeyModal={() => setShowAiDraftModal(true)}
        />
      )}
    </div>
  );
}

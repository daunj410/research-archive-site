import { useMemo, useState } from 'react';
import { Lock, PlusCircle } from 'lucide-react';
import EmptyStateCard from './components/EmptyStateCard';
import Footer from './components/Footer';
import Header from './components/Header';
import IdeaCard from './components/IdeaCard';
import IdeaForm from './components/IdeaForm';
import ResearchCard from './components/ResearchCard';
import ResearchForm from './components/ResearchForm';
import SearchAndTagFilter from './components/SearchAndTagFilter';
import {
  initialContentIdeas,
  initialResearchItems,
} from './data/sampleData';

// 전체 화면을 조율하는 메인 컴포넌트입니다.
export default function App() {
  // 현재 보고 있는 탭 ('research': 연구 자료, 'ideas': 콘텐츠 초고·아이디어)
  const [activeTab, setActiveTab] = useState('research');

  // 방문자 공개 모드(false)와 관리자 편집 모드(true)를 전환하는 상태입니다.
  const [isAdminMode, setIsAdminMode] = useState(false);

  // 샘플 데이터로 초기화한 연구 자료 목록과 콘텐츠 아이디어 목록입니다.
  const [researchItems, setResearchItems] = useState(initialResearchItems);
  const [contentIdeas, setContentIdeas] = useState(initialContentIdeas);

  // 검색어와 선택된 태그 상태 (탭마다 따로 관리합니다)
  const [researchSearch, setResearchSearch] = useState('');
  const [researchTag, setResearchTag] = useState('전체');
  const [ideaSearch, setIdeaSearch] = useState('');
  const [ideaTag, setIdeaTag] = useState('전체');

  // 관리자 폼 열림 여부 및 현재 수정 중인 항목 상태
  const [showResearchForm, setShowResearchForm] = useState(false);
  const [editingResearch, setEditingResearch] = useState(null);
  const [editingIdea, setEditingIdea] = useState(null);

  // 연구 자료에 등록된 모든 고유 태그 목록을 계산합니다.
  const researchTags = useMemo(() => {
    const allTags = researchItems.flatMap((item) => item.tags || []);
    return [...new Set(allTags)];
  }, [researchItems]);

  // 콘텐츠 아이디어에 등록된 모든 고유 태그 목록을 계산합니다.
  const ideaTags = useMemo(() => {
    const allTags = contentIdeas.flatMap((item) => item.tags || []);
    return [...new Set(allTags)];
  }, [contentIdeas]);

  // 검색어와 태그 조건에 맞는 연구 자료만 걸러냅니다.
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

  // 검색어와 태그 조건에 맞는 콘텐츠 아이디어만 걸러냅니다.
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

  // 관리자/방문자 모드 전환 시 열려 있던 편집 상태를 깔끔히 정리합니다.
  const handleToggleAdminMode = (nextMode) => {
    setIsAdminMode(nextMode);
    if (!nextMode) {
      setShowResearchForm(false);
      setEditingResearch(null);
      setEditingIdea(null);
    }
  };

  // 연구 자료 추가 또는 수정 저장
  const handleSaveResearch = (savedItem) => {
    setResearchItems((prev) => {
      const exists = prev.some((item) => item.id === savedItem.id);
      if (exists) {
        return prev.map((item) =>
          item.id === savedItem.id ? savedItem : item
        );
      }
      return [savedItem, ...prev];
    });
    setEditingResearch(null);
    setShowResearchForm(false);
  };

  // 연구 자료 삭제
  const handleDeleteResearch = (id) => {
    setResearchItems((prev) => prev.filter((item) => item.id !== id));
    if (editingResearch?.id === id) {
      setEditingResearch(null);
      setShowResearchForm(false);
    }
  };

  // 콘텐츠 아이디어 추가 또는 수정 저장
  const handleSaveIdea = (savedIdea) => {
    setContentIdeas((prev) => {
      const exists = prev.some((idea) => idea.id === savedIdea.id);
      if (exists) {
        return prev.map((idea) =>
          idea.id === savedIdea.id ? savedIdea : idea
        );
      }
      return [savedIdea, ...prev];
    });
    setEditingIdea(null);
  };

  // 콘텐츠 아이디어 삭제
  const handleDeleteIdea = (id) => {
    setContentIdeas((prev) => prev.filter((idea) => idea.id !== id));
    if (editingIdea?.id === id) {
      setEditingIdea(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isAdminMode={isAdminMode}
        onToggleAdminMode={handleToggleAdminMode}
        researchCount={researchItems.length}
        ideaCount={contentIdeas.length}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* ================= 1. 연구 자료 아카이브 화면 ================= */}
        {activeTab === 'research' && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  연구 자료 아카이브
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  논문 요약, 수업 참고 원문, 디지털 인문학 자료 링크를 주제별 태그로 정리해 두는 공간입니다.
                </p>
              </div>

              {/* 관리자 모드에서만 보이는 새 연구 자료 등록 버튼 */}
              {isAdminMode ? (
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
            {isAdminMode && (showResearchForm || editingResearch) && (
              <ResearchForm
                editingItem={editingResearch}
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

            {/* 연구 자료 카드 목록 또는 빈 상태 카드 */}
            {filteredResearchItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredResearchItems.map((item) => (
                  <ResearchCard
                    key={item.id}
                    item={item}
                    isAdminMode={isAdminMode}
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
                    ? '등록된 연구 자료가 아직 없습니다'
                    : '조건에 맞는 연구 자료를 찾지 못했습니다'
                }
                description={
                  researchItems.length === 0
                    ? '상단의 관리자 편집 모드를 켜고 첫 번째 연구 자료를 등록하거나, 샘플 데이터를 다시 불러와 보세요.'
                    : '다른 검색어를 입력하거나 선택한 태그 필터를 초기화하면 전체 연구 자료를 다시 볼 수 있습니다.'
                }
                actionLabel={
                  researchItems.length === 0
                    ? '샘플 연구 자료 다시 불러오기'
                    : '검색·태그 필터 초기화'
                }
                onAction={() => {
                  if (researchItems.length === 0) {
                    setResearchItems(initialResearchItems);
                  } else {
                    setResearchSearch('');
                    setResearchTag('전체');
                  }
                }}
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
                  교양 특강 원고, 블로그 연재, 세미나 발제문 아이디어를 단계별로 기록하고 다듬는 작업실입니다.
                </p>
              </div>

              {!isAdminMode && (
                <button
                  type="button"
                  onClick={() => handleToggleAdminMode(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-semibold hover:bg-amber-100 transition self-start sm:self-auto cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-700" />
                  관리자 모드로 전환해 초고 쓰기
                </button>
              )}
            </div>

            {/* 관리자 모드에서만 나타나는 초고·아이디어 작성/수정 폼 */}
            {isAdminMode && (
              <IdeaForm
                editingIdea={editingIdea}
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

            {/* 콘텐츠 아이디어 목록 또는 빈 상태 카드 */}
            {filteredIdeas.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredIdeas.map((idea) => (
                  <IdeaCard
                    key={idea.id}
                    idea={idea}
                    isAdminMode={isAdminMode}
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
                    ? '작성된 콘텐츠 아이디어가 아직 없습니다'
                    : '조건에 맞는 콘텐츠 아이디어를 찾지 못했습니다'
                }
                description={
                  contentIdeas.length === 0
                    ? '관리자 편집 모드에서 새 아이디어를 바로 기록하거나 샘플 노트를 다시 불러올 수 있습니다.'
                    : '검색어나 태그 선택을 초기화하면 전체 아이디어 노트를 다시 확인할 수 있습니다.'
                }
                actionLabel={
                  contentIdeas.length === 0
                    ? '샘플 아이디어 다시 불러오기'
                    : '검색·태그 필터 초기화'
                }
                onAction={() => {
                  if (contentIdeas.length === 0) {
                    setContentIdeas(initialContentIdeas);
                  } else {
                    setIdeaSearch('');
                    setIdeaTag('전체');
                  }
                }}
              />
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

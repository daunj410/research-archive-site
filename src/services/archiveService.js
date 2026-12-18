import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { isValidHttpsUrl } from '../utils/urlValidator';

// Firestore 컬렉션(폴더) 이름 상수
export const RESEARCH_COLLECTION = 'researchItems';
export const IDEAS_COLLECTION = 'contentIdeas';

/**
 * Firestore 에러 코드를 입문자가 이해하기 쉬운 한국어 안내 문구로 변환합니다.
 */
export function getFriendlyFirestoreError(error) {
  const code = error?.code || '';

  if (code === 'permission-denied') {
    return 'Firestore 접근 권한이 없습니다. Firebase 콘솔 > Firestore Database > 규칙(Rules)에 공개 읽기·관리자 쓰기 규칙을 게시했는지, 그리고 관리자 Gmail로 로그인했는지 확인해 주세요.';
  }
  if (code === 'unavailable' || code === 'failed-precondition') {
    return 'Firestore 데이터베이스에 연결할 수 없습니다. 인터넷 연결 상태와 Firebase 콘솔에서 Firestore 데이터베이스 생성 여부를 확인해 주세요.';
  }
  if (code === 'unauthenticated') {
    return '로그인이 필요한 작업입니다. 상단의 Google 로그인 버튼을 눌러 관리자 계정으로 로그인해 주세요.';
  }
  return '데이터를 불러오거나 저장하는 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
}

/**
 * 연구 자료 목록을 실시간으로 구독합니다.
 */
export function subscribeResearchItems(onData, onError) {
  const researchQuery = query(
    collection(db, RESEARCH_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    researchQuery,
    (snapshot) => {
      const items = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}

/**
 * 새 연구 자료 문서를 Firestore에 추가합니다.
 * 외부 링크(Google Drive, 학술지 논문 등)는 반드시 https:// 주소만 허용합니다.
 */
export async function createResearchItem(itemData, authorEmail) {
  if (!isValidHttpsUrl(itemData.externalUrl)) {
    throw new Error('외부 링크는 https:// 로 시작하는 올바른 주소여야 합니다.');
  }

  return addDoc(collection(db, RESEARCH_COLLECTION), {
    title: itemData.title,
    category: itemData.category,
    year: itemData.year,
    summary: itemData.summary,
    tags: itemData.tags || [],
    externalUrl: itemData.externalUrl,
    sourceLabel: itemData.sourceLabel,
    authorEmail: authorEmail || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * 기존 연구 자료 문서를 Firestore에서 수정합니다.
 */
export async function updateResearchItem(id, itemData) {
  if (!isValidHttpsUrl(itemData.externalUrl)) {
    throw new Error('외부 링크는 https:// 로 시작하는 올바른 주소여야 합니다.');
  }

  const targetRef = doc(db, RESEARCH_COLLECTION, id);
  return updateDoc(targetRef, {
    title: itemData.title,
    category: itemData.category,
    year: itemData.year,
    summary: itemData.summary,
    tags: itemData.tags || [],
    externalUrl: itemData.externalUrl,
    sourceLabel: itemData.sourceLabel,
    updatedAt: serverTimestamp(),
  });
}

/**
 * 연구 자료 문서를 Firestore에서 삭제합니다.
 */
export async function deleteResearchItem(id) {
  const targetRef = doc(db, RESEARCH_COLLECTION, id);
  return deleteDoc(targetRef);
}

/**
 * 콘텐츠 초고 및 아이디어 목록을 실시간으로 구독합니다.
 */
export function subscribeContentIdeas(onData, onError) {
  const ideasQuery = query(
    collection(db, IDEAS_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    ideasQuery,
    (snapshot) => {
      const items = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}

/**
 * 새 콘텐츠 초고/아이디어를 Firestore에 추가합니다.
 */
export async function createContentIdea(ideaData, authorEmail) {
  return addDoc(collection(db, IDEAS_COLLECTION), {
    title: ideaData.title,
    format: ideaData.format,
    status: ideaData.status,
    updatedAtLabel: ideaData.updatedAt,
    summary: ideaData.summary,
    draftContent: ideaData.draftContent || '',
    tags: ideaData.tags || [],
    authorEmail: authorEmail || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * 기존 콘텐츠 초고/아이디어를 Firestore에서 수정합니다.
 */
export async function updateContentIdea(id, ideaData) {
  const targetRef = doc(db, IDEAS_COLLECTION, id);
  return updateDoc(targetRef, {
    title: ideaData.title,
    format: ideaData.format,
    status: ideaData.status,
    updatedAtLabel: ideaData.updatedAt,
    summary: ideaData.summary,
    draftContent: ideaData.draftContent || '',
    tags: ideaData.tags || [],
    updatedAt: serverTimestamp(),
  });
}

/**
 * 콘텐츠 초고/아이디어를 Firestore에서 삭제합니다.
 */
export async function deleteContentIdea(id) {
  const targetRef = doc(db, IDEAS_COLLECTION, id);
  return deleteDoc(targetRef);
}

/**
 * 처음 빈 Firestore를 열었을 때 관리자가 버튼 한 번으로
 * 샘플 영문학 연구 자료 또는 아이디어 노트를 등록할 수 있도록 돕는 함수입니다.
 */
export async function seedSampleResearchItems(sampleItems, authorEmail) {
  const batch = writeBatch(db);
  sampleItems.forEach((item) => {
    const newDocRef = doc(collection(db, RESEARCH_COLLECTION));
    batch.set(newDocRef, {
      title: item.title,
      category: item.category,
      year: item.year,
      summary: item.summary,
      tags: item.tags || [],
      externalUrl: item.externalUrl,
      sourceLabel: item.sourceLabel,
      authorEmail: authorEmail || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  return batch.commit();
}

export async function seedSampleContentIdeas(sampleIdeas, authorEmail) {
  const batch = writeBatch(db);
  sampleIdeas.forEach((idea) => {
    const newDocRef = doc(collection(db, IDEAS_COLLECTION));
    batch.set(newDocRef, {
      title: idea.title,
      format: idea.format,
      status: idea.status,
      updatedAtLabel: idea.updatedAt,
      summary: idea.summary,
      draftContent: idea.draftContent || '',
      tags: idea.tags || [],
      authorEmail: authorEmail || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  return batch.commit();
}

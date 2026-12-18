import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  where,
  query,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { isValidHttpsUrl } from '../utils/urlValidator';

// Firestore 컬렉션(폴더) 이름 상수
export const RESEARCH_COLLECTION = 'researchItems';
export const IDEAS_COLLECTION = 'contentIdeas';
export const TOPICS_COLLECTION = 'researchTopics';
export const TASKS_COLLECTION = 'researchTasks';
export const MEMBERS_COLLECTION = 'labMembers';

/**
 * Firestore 문서를 생성일(createdAt) 최신순으로 정렬하는 공통 도우미입니다.
 * (복합 색인 없이도 권한별 where 쿼리가 동작하도록 클라이언트에서 정렬합니다.)
 */
function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => {
    const aSec = a.createdAt?.seconds || 0;
    const bSec = b.createdAt?.seconds || 0;
    return bSec - aSec;
  });
}

/**
 * 사용자 역할(admin / member / viewer / guest)에 맞춰
 * Firestore 보안 규칙과 충돌하지 않는 쿼리를 만들어 줍니다.
 */
function buildVisibilityQuery(collectionName, userRole) {
  const colRef = collection(db, collectionName);

  if (userRole === 'admin') {
    return query(colRef);
  }
  if (userRole === 'member') {
    return query(colRef, where('visibility', 'in', ['public', 'lab']));
  }
  return query(colRef, where('visibility', '==', 'public'));
}

/**
 * Firestore 에러 코드를 입문자가 이해하기 쉬운 한국어 안내 문구로 변환합니다.
 */
export function getFriendlyFirestoreError(error) {
  const code = error?.code || '';

  if (code === 'permission-denied') {
    return 'Firestore 접근 권한이 없습니다. Firebase 콘솔 > Firestore Database > 규칙(Rules)에 사용자별 권한 규칙을 게시했는지 확인해 주세요.';
  }
  if (code === 'unavailable' || code === 'failed-precondition') {
    return 'Firestore 데이터베이스에 연결할 수 없습니다. 인터넷 연결 상태와 Firebase 콘솔 상태를 확인해 주세요.';
  }
  if (code === 'unauthenticated') {
    return '로그인이 필요한 작업입니다. 상단의 Google 로그인 버튼을 눌러 로그인해 주세요.';
  }
  return '데이터를 불러오거나 저장하는 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
}

// ============================================================
// 1. 연구실 멤버(사용자별 접근 권한) 관리
// ============================================================

export function subscribeLabMembers(userEmail, isAdmin, onData, onError) {
  const colRef = collection(db, MEMBERS_COLLECTION);
  const targetQuery = isAdmin
    ? query(colRef)
    : query(colRef, where('email', '==', (userEmail || '').trim().toLowerCase()));

  return onSnapshot(
    targetQuery,
    (snapshot) => {
      const members = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      onData(sortByCreatedAtDesc(members));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function addLabMember(memberData, addedByEmail) {
  const normalizedEmail = (memberData.email || '').trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('올바른 Google 이메일 주소를 입력해 주세요.');
  }

  return addDoc(collection(db, MEMBERS_COLLECTION), {
    email: normalizedEmail,
    name: (memberData.name || '').trim() || normalizedEmail.split('@')[0],
    role: memberData.role === 'admin' ? 'admin' : 'member',
    note: (memberData.note || '').trim(),
    addedBy: addedByEmail || '',
    createdAt: serverTimestamp(),
  });
}

export async function updateLabMemberRole(id, role) {
  return updateDoc(doc(db, MEMBERS_COLLECTION, id), {
    role: role === 'admin' ? 'admin' : 'member',
    updatedAt: serverTimestamp(),
  });
}

export async function removeLabMember(id) {
  return deleteDoc(doc(db, MEMBERS_COLLECTION, id));
}

// ============================================================
// 2. 연구 주제 및 논문 작성 현황 (Topics)
// ============================================================

export function subscribeResearchTopics(userRole, onData, onError) {
  const q = buildVisibilityQuery(TOPICS_COLLECTION, userRole);
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      onData(sortByCreatedAtDesc(items));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function createResearchTopic(topicData, authorEmail) {
  return addDoc(collection(db, TOPICS_COLLECTION), {
    title: topicData.title,
    stage: topicData.stage || '자료 수집',
    progress: Number(topicData.progress) || 0,
    targetVenue: topicData.targetVenue || '',
    dueDate: topicData.dueDate || '',
    summary: topicData.summary || '',
    visibility: topicData.visibility || 'lab',
    authorEmail: authorEmail || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateResearchTopic(id, topicData) {
  return updateDoc(doc(db, TOPICS_COLLECTION, id), {
    title: topicData.title,
    stage: topicData.stage || '자료 수집',
    progress: Number(topicData.progress) || 0,
    targetVenue: topicData.targetVenue || '',
    dueDate: topicData.dueDate || '',
    summary: topicData.summary || '',
    visibility: topicData.visibility || 'lab',
    updatedAt: serverTimestamp(),
  });
}

export async function deleteResearchTopic(id) {
  return deleteDoc(doc(db, TOPICS_COLLECTION, id));
}

// ============================================================
// 3. 연구 자료 (Research Items)
// ============================================================

export function subscribeResearchItems(userRole, onData, onError) {
  const q = buildVisibilityQuery(RESEARCH_COLLECTION, userRole);
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      onData(sortByCreatedAtDesc(items));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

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
    topicTitle: itemData.topicTitle || '',
    visibility: itemData.visibility || 'public',
    authorEmail: authorEmail || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateResearchItem(id, itemData) {
  if (!isValidHttpsUrl(itemData.externalUrl)) {
    throw new Error('외부 링크는 https:// 로 시작하는 올바른 주소여야 합니다.');
  }

  return updateDoc(doc(db, RESEARCH_COLLECTION, id), {
    title: itemData.title,
    category: itemData.category,
    year: itemData.year,
    summary: itemData.summary,
    tags: itemData.tags || [],
    externalUrl: itemData.externalUrl,
    sourceLabel: itemData.sourceLabel,
    topicTitle: itemData.topicTitle || '',
    visibility: itemData.visibility || 'public',
    updatedAt: serverTimestamp(),
  });
}

export async function deleteResearchItem(id) {
  return deleteDoc(doc(db, RESEARCH_COLLECTION, id));
}

// ============================================================
// 4. 논문·콘텐츠 초고 및 아이디어 (Content Ideas)
// ============================================================

export function subscribeContentIdeas(userRole, onData, onError) {
  const q = buildVisibilityQuery(IDEAS_COLLECTION, userRole);
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      onData(sortByCreatedAtDesc(items));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function createContentIdea(ideaData, authorEmail) {
  return addDoc(collection(db, IDEAS_COLLECTION), {
    title: ideaData.title,
    format: ideaData.format,
    status: ideaData.status,
    updatedAtLabel: ideaData.updatedAt,
    summary: ideaData.summary,
    draftContent: ideaData.draftContent || '',
    tags: ideaData.tags || [],
    topicTitle: ideaData.topicTitle || '',
    visibility: ideaData.visibility || 'lab',
    authorEmail: authorEmail || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateContentIdea(id, ideaData) {
  return updateDoc(doc(db, IDEAS_COLLECTION, id), {
    title: ideaData.title,
    format: ideaData.format,
    status: ideaData.status,
    updatedAtLabel: ideaData.updatedAt,
    summary: ideaData.summary,
    draftContent: ideaData.draftContent || '',
    tags: ideaData.tags || [],
    topicTitle: ideaData.topicTitle || '',
    visibility: ideaData.visibility || 'lab',
    updatedAt: serverTimestamp(),
  });
}

export async function deleteContentIdea(id) {
  return deleteDoc(doc(db, IDEAS_COLLECTION, id));
}

// ============================================================
// 5. 후속 연구 업무 (Research Tasks)
// ============================================================

export function subscribeResearchTasks(userRole, onData, onError) {
  const q = buildVisibilityQuery(TASKS_COLLECTION, userRole);
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      onData(sortByCreatedAtDesc(items));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function createResearchTask(taskData, authorEmail) {
  return addDoc(collection(db, TASKS_COLLECTION), {
    title: taskData.title,
    status: taskData.status || '할 일',
    priority: taskData.priority || '보통',
    topicTitle: taskData.topicTitle || '일반 연구',
    dueDate: taskData.dueDate || '',
    reason: taskData.reason || '',
    source: taskData.source || 'manual',
    visibility: taskData.visibility || 'lab',
    authorEmail: authorEmail || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateResearchTask(id, updates) {
  return updateDoc(doc(db, TASKS_COLLECTION, id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteResearchTask(id) {
  return deleteDoc(doc(db, TASKS_COLLECTION, id));
}

// ============================================================
// 6. 초기 샘플 데이터 채우기 (관리자용)
// ============================================================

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
      topicTitle: item.topicTitle || '',
      visibility: item.visibility || 'public',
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
      topicTitle: idea.topicTitle || '',
      visibility: idea.visibility || 'public',
      authorEmail: authorEmail || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  return batch.commit();
}

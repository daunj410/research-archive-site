import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase 무료(Spark) 요금제 설정입니다.
// 환경변수(.env)를 쓰지 않고 Firebase 콘솔의 웹 앱 설정을 여기에 직접 입력합니다.
const firebaseConfig = {
  apiKey: 'AIzaSyBAus5fEjgmXQvXTz740l3ZJXUe4E02p6M',
  authDomain: 'my-office-fb033.firebaseapp.com',
  projectId: 'my-office-fb033',
  messagingSenderId: '469419329154',
  appId: '1:469419329154:web:3bd2a77d4b0cc1dc0e569b',
};

// 설정값이 비어 있거나 예시 문구인지 확인하는 플래그입니다.
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.includes('여기에')
);

// Firebase 앱, Google 로그인(Auth), 데이터베이스(Firestore)만 초기화합니다.
// (유료 요금제가 필요한 Storage나 Cloud Functions는 사용하지 않습니다.)
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Google 로그인 팝업에서 항상 계정을 선택할 수 있도록 설정합니다.
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

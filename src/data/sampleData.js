// 서버 없이도 화면을 미리 체험해 볼 수 있는 영문학 연구 아카이브 샘플 데이터입니다.

export const initialResearchItems = [
  {
    id: 'res-1',
    title: '셰익스피어 『햄릿』 독백 구조와 디지털 텍스트 분석',
    category: '논문 · 드라마',
    year: '2026',
    summary:
      '『햄릿』의 7대 독백에서 반복되는 의문문과 망설임의 어휘 빈도를 정리하고, 고전 비극을 현대 디지털 인문학 관점으로 읽는 방법을 탐구한 연구 노트입니다.',
    tags: ['셰익스피어', '영국희곡', '디지털인문학'],
    externalUrl: 'https://www.folger.edu/explore/shakespeares-works/hamlet/',
    sourceLabel: 'Folger Shakespeare Library 원문 보기',
  },
  {
    id: 'res-2',
    title: '버지니아 울프 『등대로』의 시간 의식과 의식의 흐름',
    category: '연구 노트 · 현대소설',
    year: '2025',
    summary:
      '「창문」, 「세월은 흐르고」, 「등대」 3부 구성 속에서 주관적 시간과 객관적 시간이 교차하는 장면을 발췌하고, 서사 시점 이동을 도식화했습니다.',
    tags: ['모더니즘', '버지니아울프', '서사학'],
    externalUrl: 'https://www.gutenberg.org/ebooks/5670',
    sourceLabel: 'Project Gutenberg 전자책 원문',
  },
  {
    id: 'res-3',
    title: '영국 낭만주의 시와 생태비평(Ecocriticism)의 재조명',
    category: '발표 자료 · 영시',
    year: '2025',
    summary:
      '워드워스와 콜리지의 자연 묘사를 단순한 풍경 예찬이 아닌 인간과 자연의 공존 윤리로 해석하며, 기후 위기 시대의 영시 교육 방향을 제안합니다.',
    tags: ['낭만주의', '영시', '생태비평'],
    externalUrl:
      'https://www.poetryfoundation.org/collections/152982/an-introduction-to-british-romanticism',
    sourceLabel: 'Poetry Foundation 자료실',
  },
  {
    id: 'res-4',
    title: '조지 오웰 『1984』의 신어(Newspeak)와 언어 권력',
    category: '학술 에세이 · 비평',
    year: '2026',
    summary:
      '어휘 축소가 인간의 사유 범위를 어떻게 제한하는지 분석하고, 현대 미디어 환경에서의 언어 프레임 현상과 비교한 세미나 참고 자료입니다.',
    tags: ['조지오웰', '디스토피아', '언어와권력'],
    externalUrl: 'https://www.britannica.com/topic/Nineteen-Eighty-four',
    sourceLabel: 'Britannica 작품 해설 링크',
  },
  {
    id: 'res-5',
    title: '제인 오스틴 『오만과 편견』의 자유간접화법과 아이러니',
    category: '강의 참고 · 19세기 소설',
    year: '2024',
    summary:
      '화자의 목소리와 인물의 내면이 절묘하게 겹치는 자유간접화법 문장을 선별해, 학부 영문학 수업에서 원서 읽기에 활용할 수 있도록 정리했습니다.',
    tags: ['제인오스틴', '19세기소설', '서사학'],
    externalUrl: 'https://www.gutenberg.org/ebooks/1342',
    sourceLabel: 'Project Gutenberg 원서 링크',
  },
];

export const initialContentIdeas = [
  {
    id: 'idea-1',
    title: '셰익스피어 소네트로 읽는 현대의 사랑과 시간',
    format: '교양 특강 원고',
    status: '초고 작성 중',
    updatedAt: '2026-12-16',
    summary:
      '소네트 18번과 116번을 중심으로, 400년 전 영시가 오늘날의 감정과 어떻게 맞닿아 있는지 대중 눈높이로 풀어내는 50분 특강 초안입니다.',
    draftContent:
      '도입부에서는 "Shall I compare thee to a summer\'s day?"의 리듬을 소리 내어 읽으며 청중의 흥미를 끕니다. 이어서 14행 시 형식이 감정을 압축하는 방식을 설명하고, 현대 한국어 번역본 두 가지를 나란히 비교합니다.',
    tags: ['셰익스피어', '영시', '교양특강'],
  },
  {
    id: 'idea-2',
    title: '영문학 입문자를 위한 원서 정독 4단계 가이드',
    format: '블로그 연재',
    status: '발행 준비',
    updatedAt: '2026-12-14',
    summary:
      '영어 소설 원서를 처음 펼칠 때 사전에만 매달리지 않고 문맥과 화자의 어조를 파악하는 현실적인 읽기 루틴을 정리한 글입니다.',
    draftContent:
      '1단계: 첫 3페이지는 사전을 찾지 않고 분위기 파악하기 / 2단계: 반복되는 핵심 단어 5개만 표시하기 / 3단계: 문단별 1줄 한국어 요약 남기기 / 4단계: 인상 깊은 문장 1개를 필사하며 감상 기록하기.',
    tags: ['원서읽기', '학습법', '영문학입문'],
  },
  {
    id: 'idea-3',
    title: '디스토피아 고전 3선 비교 세미나 발제문',
    format: '세미나 기획',
    status: '아이디어',
    updatedAt: '2026-12-10',
    summary:
      '『1984』, 『멋진 신세계』, 『시녀 이야기』 속 통제 방식의 차이를 한눈에 비교하는 토론 질문지 아이디어입니다.',
    draftContent:
      '핵심 질문: (1) 공포를 통한 통제와 쾌락을 통한 통제 중 어느 쪽이 더 교묘한가? (2) 세 작품에서 "기억"과 "기록"이 저항의 도구가 되는 장면은 무엇인가?',
    tags: ['디스토피아', '조지오웰', '토론수업'],
  },
  {
    id: 'idea-4',
    title: '같은 영시, 세 가지 한국어 번역 비교하기',
    format: '뉴스레터',
    status: '초고 작성 중',
    updatedAt: '2026-12-08',
    summary:
      '로버트 프로스트의 「가지 않은 길」 마지막 연을 서로 다른 어조로 번역해 보며 문학 번역의 재미를 전하는 짧은 뉴스레터 초고입니다.',
    draftContent:
      '직역에 가까운 번역, 리듬을 살린 운문 번역, 현대 구어체 번역을 나란히 배치하고 독자가 가장 마음에 드는 문장을 고를 수 있도록 구성합니다.',
    tags: ['영시', '문학번역', '뉴스레터'],
  },
];

// 콘텐츠 아이디어 상태 목록 (배지 색상 구분용)
export const IDEA_STATUS_OPTIONS = ['아이디어', '초고 작성 중', '발행 준비'];

// 콘텐츠 형식 예시 목록
export const IDEA_FORMAT_OPTIONS = [
  '교양 특강 원고',
  '블로그 연재',
  '세미나 기획',
  '뉴스레터',
  '유튜브/오디오 대본',
  '에세이 초고',
];

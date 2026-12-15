/**
 * Festival Stamp Tour - Application Configuration & i18n
 * 축제 명칭, 부스 목표, 시스템 안내 문구 및 에러 메시지 중앙 관리 모듈
 *
 * 💡 본 저장소를 포크하여 사용 시, 아래 APP_CONFIG 내의 설정값만 수정하면
 *    Supabase 연결, 행사 명칭, 학번 자릿수, 텍스트 문구, 부스 아이콘까지
 *    프런트엔드 화면에 반영됩니다. DB 검증·도메인과 PWA 설치 정보는 README를 참고하세요.
 */

window.APP_CONFIG = {
  locale: "ko",

  // 1. Supabase 클라우드 데이터베이스 연결 설정
  // 💡 포크 후 본인의 Supabase 프로젝트 URL과 Publishable Anon Key로 교체해 주세요.
  supabase: {
    url: "https://zwsrsapgirvzngdxtiqs.supabase.co",
    anonKey: "sb_publishable_b4_O1BqurzpZuLN87ACpZg_g73kYnR-"
  },

  // 2. 인증 및 학생 식별 규칙 설정
  auth: {
    domain: "@festival.com",          // 내부 식별용 가상 이메일 도메인
    studentIdPattern: "^\\d{5}$",   // 서현고 5자리 숫자 학번
    studentIdPlaceholder: "학번을 입력하세요 (예: 20101)",
    studentIdHelp: "5자리 숫자 학번"
  },

  // 3. 행사 기본 브랜드 및 헤더 메타 정보
  festival: {
    title: "서현고 동아리 발표회",
    subTitle: "서현고 동아리 발표회 스탬프 투어",
    categoryChip: "함께 만드는 동아리 발표회",
    heroTitle: "우리 동아리의<br><span class=\"ft-highlight\">반짝이는 순간들!</span>",
    heroSubtitle: "모으는 재미가 있는 동아리 발표회",
    heroSticker: "LET'S<br>COLLECT!",
    loginArtBadge: "CLUB DAY",
    adminHeaderSticker: "GOOD<br>CLUB DAY!",
    copyright: "© 2026 Festival Stamp Tour System. All Rights Reserved."
  },

  // 공통 화면 문구는 locales/ko.js에 있습니다. 필요한 항목만 여기서 덮어쓰세요.
  // 예: student: { gridHeading: "어느 부스부터 둘러볼까요?" },
  student: {
    gridHeading: "어디로 가볼까?"
  },
  completion: {
    modalDesc: "모든 부스를 둘러봤네요<br>오늘의 기억이 오래 남길 바랄게요."
  },
  portal: {
    desktopDesc: "참여 현황부터 학생 랭킹까지 한곳에서 볼 수 있어요."
  },

  // 제작 크레딧
  credits: {
    title: "제작 크레딧",
    subtitle: "Festival Stamp Tour System",
    teamName: "SHIC",
    description: "본 스탬프 투어는 참가자들의 즐거운 축제 경험과 공정한 이벤트 운영을 위해 제작되었습니다.",
    members: [
      {
        role: "Project Architecture & Full-stack",
        name: "20322 조하진",
        desc: "시스템 아키텍처, 실시간 보안 검증 파이프라인 설계"
      },
      {
        role: "UI/UX & Design System",
        name: "20824 조하진",
        desc: "미니멀 스티커북 테마 및 반응형 인터랙션 구현"
      }
    ],
    techStack: "HTML5 · CSS3 (Custom Stickerbook) · Vanilla JS · Supabase (PostgreSQL)",
    repoNotice: "본 시스템은 오픈소스 기반으로 커스텀이 가능하도록 설계되었습니다."
  }
};

# 바이브클래스 (Vibe Class)

초등교사가 수업 시간에 활용할 게임과 웹앱을 학년과 교과에 맞춰 찾고 다시 꺼내 쓸 수 있는 수업자료 모음입니다. 회원가입 없이 자료 검색, 찜, 게임 열기를 이용할 수 있습니다.

[바로 체험하기](https://vibe-class-main.vercel.app/) · [44초 사용법 영상](https://vibe-class-main.vercel.app/guide/usage.mp4)

## 수업 준비하기

1. 첫 화면의 **수업자료 둘러보기**를 누릅니다.
2. 검색창에 ‘분수’처럼 수업 주제를 입력하거나 **필터**에서 학년과 교과를 고릅니다. Ctrl+K 또는 ⌘K로 빠른 검색도 할 수 있습니다.
3. 자료 제목을 눌러 설명을 읽고 **게임 열기**로 활동을 시작합니다. 활동지가 첨부된 자료는 상세 화면에서 내려받을 수 있습니다.
4. 카드 오른쪽 위 책갈피를 누르면 같은 브라우저에 저장됩니다. 검색 조건을 지우고 **찜**을 누르면 저장한 자료만 모아 볼 수 있습니다.

댓글은 임의로 조합한 닉네임으로 접수하며 관리자 승인 후 공개됩니다. 댓글에 학생 이름이나 연락처를 넣지 마세요.

## 만든 과정

Next.js App Router와 React, TypeScript로 자료 목록과 상세 화면을 만들고 Tailwind CSS로 PC와 휴대폰 화면에 맞췄습니다. 수업 준비 중 필요한 자료를 빨리 찾도록 교과·학년 필터, 빠른 검색, 브라우저에 저장하는 찜 기능을 더했습니다. Supabase에서 자료와 파일을 관리하고 Vercel로 배포합니다.

Claude Code와 Codex를 활용해 코드 작성, 미니게임 난이도 조정, 닉네임 자동 생성과 댓글 승인 기능을 구현했습니다. Playwright로 실제 검색과 찜 과정을 녹화하고 FFmpeg로 자막을 넣었습니다.

## 개발 환경

Node.js 24에서 npm ci로 의존성을 설치하고 .env.example을 참고해 .env.local을 구성합니다. 새 Supabase 프로젝트는 supabase 폴더의 schema.sql, content.sql, comment-delete.sql, comment-approval.sql, ranking.sql을 순서대로 실행합니다. 관리자 비밀번호와 서버 전용 키는 저장소에 올리지 않습니다. npm run dev로 로컬 서버를 시작하고 npm run build로 빌드를 확인합니다.

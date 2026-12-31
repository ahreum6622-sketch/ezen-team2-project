# 펜타 (PENTA) · 이젠 2조

> 당신의 응원으로 완성되는 다섯 번째 조각
> LCK에 관심 많은 해외 팬을 위한 모바일 웹 · 리액트(React + Vite)

## 바로 보기

- 미리보기 주소: https://ahreum6622-sketch.github.io/ezen-team2-project/
  - main 에 합쳐질 때마다 자동으로 새로 만들어져요 (2~3분 걸려요).
  - 휴대폰으로 열거나, 크롬 F12 → 휴대폰 모양 아이콘으로 보세요.

## 처음 한 번만 준비하기

1. **Node.js 설치**: https://nodejs.org 에서 `LTS` 버튼을 눌러 설치 (다음 → 다음 → 완료).
2. **GitHub Desktop 으로 저장소 받기**: `File` → `Clone repository` → `ezen-team2-project`.
3. **VS Code 로 열기**: GitHub Desktop 에서 `Open in Visual Studio Code`.
4. **설치 한 줄**: VS Code 위 메뉴 `Terminal` → `New Terminal` → 아래 입력 후 Enter
   ```
   npm install
   ```
   (`node_modules` 폴더가 생기면 성공. 이 폴더는 깃허브에 안 올라가요.)

## 매일 작업 순서

1. GitHub Desktop 위쪽 `Current branch` 가 내 이름 브랜치인지 확인 (main 이면 내 브랜치로 바꾸기)
2. `Fetch origin` → 메뉴 `Branch` → `Update from main` (최신본 받기)
3. VS Code 터미널에서 화면 띄우기
   ```
   npm run dev
   ```
   → 나오는 주소(http://localhost:5173)를 크롬에서 열기. 파일을 저장하면 화면이 바로 바뀌어요. 끌 때는 터미널에서 `Ctrl + C`.
4. 내 화면 폴더(`src/pages/내화면/`)만 고치기
5. GitHub Desktop 왼쪽 `Changes` 에 내 폴더 파일만 체크 → Summary 에 `[이름] 한 일` → `Commit to 내브랜치` → `Push origin`
6. 하루 끝나기 전 `Branch` → `Create pull request` → 단톡에 "승인 부탁해요"

`package.json` 이 바뀌었다는 말이 단톡에 올라오면 `npm install` 을 한 번 더 해주세요.

## 폴더 구조

| 폴더 | 내용 | 담당 |
| --- | --- | --- |
| `src/pages/home/` | 홈 · 공지사항 · 직관 가이드 | 미정 |
| `src/pages/team/` | 팀 · 팀 상세 · 선수 · 굿즈 | 미정 |
| `src/pages/watch/` | 워치 (실시간 응원 · 하이라이트 · 자체 콘텐츠) | 미정 |
| `src/pages/match/` | 경기 (순위 · 일정 · 예매 · 경기 상세) | 미정 |
| `src/pages/my/`, `notifications/` | 마이페이지 · 알림 | 미정 |
| `src/pages/onboarding/`, `loading/` | 로딩 · 온보딩(국가 · 팀 선택) | 미정 |
| `src/components/` | 상단바 · 메뉴바 · 로고 · 선수 사진 같은 공통 부품 | 아름(팀장) |
| `src/data/` | 팀 · 선수 · 경기 · 뉴스 내용 | 아름(팀장) |
| `src/i18n/` | 4개 언어 문구 (ko · en · zh · vi) | 아름(팀장) |
| `src/styles/`, `src/` 바로 아래 파일(`App.jsx`, `theme.js` 등) | 공통 색 · 글꼴 · 화면 주소 · 팀 색 | 아름(팀장) |
| `public/common/` | 공통 디자인 규칙 숫자. 설명은 [docs/design-rules.md](docs/design-rules.md) | 아름(팀장) |
| `public/images/` | 사진 · 로고 (1MB 이하) | 같이 |
| `public/videos/` | 앱 화면에 나오는 영상만 (온보딩 배경 · 워치 실시간) | 아름(팀장) 승인 후 |
| `package.json`, `index.html`, 규칙 파일(`.md`) 등 맨 위 파일 | 앱 설정 · 팀 규칙 | 아름(팀장) |
| `docs/` | 기획서 · 회의록 | 같이 |

## 절대 규칙

1. main에서 작업하지 않는다. 작업 전 `Current branch` 가 내 이름인지 확인.
2. 작업 시작 전 항상 `Fetch origin` → `Branch` → `Update from main`.
3. 내 화면 폴더의 파일만 수정한다. 공통 부품 · 데이터 · 문구가 필요하면 팀장에게 요청. 담당이 미정인 동안에도 공통 파일은 고치지 않고, 바뀐 파일에 섞여 있으면 올리지 말고 팀장에게 말한다.
4. 화면에 보이는 글자는 문구 파일(`src/i18n`)에 4개 언어로 넣고 불러온다.
5. 색은 직접 적지 않고 변수(`var(--point)` 등)를 쓴다. 그래야 응원팀 색으로 바뀐다.
6. 파일 · 폴더 · 이미지 이름은 영어 소문자, 숫자, 하이픈(-)만. (화면 파일 `.jsx` 만 첫 글자 대문자)
7. 커밋 메시지는 `[이름] 한 일` 형식으로, 작게 자주.
8. PR 합치기(Merge)는 아름(팀장)과 서연만 한다. 두 사람의 PR은 승인 없이 바로 합칠 수 있다. 다른 팀원 PR은 1명이 승인(Approve)한 뒤 두 사람 중 한 명이 합친다. 합치면 단톡에 알린다.
9. 파일 삭제 · 이름 변경 · 이동은 단톡에 먼저 말하고 한다.
10. 모르겠으면 아무것도 누르지 말고 캡처해서 팀장에게. `Force push`, `Discard all changes`, 남의 브랜치 `Delete` 금지.
11. 이미지는 1MB 이하로 압축. 앱 화면에 나오는 영상만 `public/videos/` 에 넣고, 새 영상은 팀장 승인 후 올린다 (50MB 이하 권장, 100MB 넘으면 깃허브가 안 받음). 그 밖의 영상 · PSD · 원본은 구글 드라이브에.

## AI 사용

- 웹 채팅 AI(Claude, ChatGPT): `AI_RULES.md` 내용을 프로젝트 지침에 붙여넣고 시작한다.
- 내 폴더를 직접 다루는 AI(Claude Code, Codex 등): `CLAUDE.md` / `AGENTS.md` 를 자동으로 읽는다. "시작할게", "올려줘", "PR 올려줘", "승인해줘", "지금 상태 알려줘" 라고 말하면 된다. 코덱스를 처음 쓰면 `docs/codex-guide.md` 를 보고 준비한다.

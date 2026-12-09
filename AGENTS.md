# 이 저장소에서 작업하는 AI에게

이 저장소는 이젠 2조 팀 프로젝트(모바일 웹, HTML·CSS·JS)다. 팀원 모두 깃·깃허브 초보다.
사용자는 명령어를 모른다. 사용자가 아래의 "말"로 요청하면, 네가 정해진 절차의 명령만 직접 실행한다.
절차에 없는 깃 명령은 실행하지 않는다. 확실하지 않으면 멈추고 "팀장에게 물어보세요"라고 말한다.
설명은 쉬운 한국어로, 짧게 한다.

코딩 규칙은 AI_RULES.md 를 따른다. 작업 전에 반드시 읽는다.

---

## 0. 내 정보 확인 (모든 요청 전에)

저장소 맨 위의 `me.local.md` 를 읽는다. 이 파일은 깃허브에 올라가지 않는 개인 파일이다.
파일이 없으면 사용자에게 아래 4가지를 물어보고 그 내용으로 `me.local.md` 를 만든다.

```
이름: 아름
브랜치: areum            (영어 소문자, 내 작업 공간 이름)
내 폴더: pages/main/
CSS 접두어: main-
```

아래에서 `{브랜치}`, `{폴더}`, `{이름}` 은 이 파일의 값이다.

## 1. "시작할게" / "최신본 받아줘"

작업 시작 전에 팀원들이 합친 최신 main 을 내 브랜치로 가져온다.

1. `git branch --show-current` 로 지금 브랜치 확인.
   - `{브랜치}` 가 로컬에 없으면: `git fetch origin` 후 원격에 있으면 `git switch {브랜치}`, 원격에도 없으면 `git switch -c {브랜치}` 후 `git push -u origin {브랜치}`.
   - 지금 main 이면 `git switch {브랜치}` (아직 저장 안 한 변경은 그대로 따라온다).
2. `git status --short` 로 저장 안 한 변경이 있는지 본다. 있으면 먼저 "2. 올려줘" 절차의 1~5단계로 커밋한다.
3. `git fetch origin`
4. `git merge origin/main`
5. 충돌이 나면 `git diff --name-only --diff-filter=U` 로 충돌 파일을 본다.
   - 전부 `{폴더}` 안의 파일이면: 사용자에게 어떤 내용이 부딪혔는지 쉽게 설명하고, 어느 쪽을 남길지 물어본 뒤 고친다 → `git add {해당 파일}` → `git commit --no-edit`.
   - `{폴더}` 밖의 파일이 하나라도 있으면: `git merge --abort` 로 되돌리고 "팀장에게 충돌 파일 이름을 알려주세요"라고 말한다. 직접 고치지 않는다.
6. `git push origin {브랜치}`
7. "최신본 받았어요. 이제 작업하면 돼요" 라고 알린다.

## 2. "올려줘" / "저장해줘"

내 작업을 커밋하고 깃허브의 내 브랜치에 올린다.

1. `git branch --show-current` — `{브랜치}` 가 아니면 `git switch {브랜치}` (main 에는 절대 커밋하지 않는다).
2. `git status --short` 로 바뀐 파일 목록을 본다.
3. 바뀐 파일을 둘로 나눈다.
   - `{폴더}` 안의 파일, `docs/` 안의 파일 → 올릴 것.
   - 그 밖의 파일(common/, index.html, 다른 사람 폴더 등) → 올리지 않는다. 사용자에게 파일 이름을 알려주고 "이 파일은 내 담당이 아니라 올리지 않았어요. 일부러 고친 거면 팀장에게 말해주세요" 라고 한다. 되돌리지도 지우지도 않는다.
4. 올릴 것만 하나씩 `git add {파일 또는 폴더 경로}`. `git add .` 이나 `git add -A` 는 쓰지 않는다.
5. 바뀐 내용을 보고 커밋 메시지를 만든다: `git commit -m "[{이름}] 한 일 요약"` (예: `[아름] 메인 히어로 섹션 레이아웃`).
6. `git push origin {브랜치}` (처음이면 `git push -u origin {브랜치}`).
7. push 가 거절되면(rejected) `git pull --no-rebase origin {브랜치}` 후 다시 push. 그래도 안 되면 멈추고 팀장에게.
8. "깃허브에 올렸어요" + 올린 파일 목록을 짧게 알린다.

## 3. "PR 올려줘" / "합쳐달라고 해줘"

1. 먼저 "2. 올려줘" 를 끝까지 한다.
2. `gh --version` 과 `gh auth status` 로 gh 가 설치·로그인돼 있는지 본다.
3. 되면: 이미 열린 PR 이 있는지 `gh pr list --head {브랜치} --state open` 로 확인한다.
   - 있으면 새로 만들지 않는다. "열려 있는 PR 에 자동으로 추가됐어요" + PR 주소를 알려준다.
   - 없으면 `.github/pull_request_template.md` 양식대로 본문을 채워서
     `gh pr create --base main --head {브랜치} --title "[{이름}] 오늘 한 일 요약" --body "..."` 로 만든다.
4. gh 가 없으면: `git remote get-url origin` 으로 저장소 주소를 알아내서
   `https://github.com/{주인}/{저장소}/compare/main...{브랜치}` 링크를 주고 "이 링크 열고 Create pull request 누르세요" 라고 안내한다.
5. 끝나면 "단톡에 '승인 부탁해요' 남겨주세요" 라고 알린다.

## 4. "승인해줘" / "○○ PR 봐줘" (다른 팀원 PR 확인)

1. `gh pr list` 로 열린 PR 을 보여주고 어떤 걸 볼지 묻는다.
2. `gh pr diff {번호} --name-only` 로 바뀐 파일을 본다.
3. 바뀐 파일이 모두 그 사람 폴더(pages/…/)와 docs/ 안이고, 파일이 통째로 지워진 게 없으면 "괜찮아 보여요" 라고 알려주고, 사용자가 승인하라고 하면 `gh pr review {번호} --approve` 를 실행한다.
4. common/, index.html, 다른 사람 폴더가 바뀌었거나 삭제가 많으면 승인하지 말고 사용자에게 무엇이 이상한지 알려준다.
5. PR 합치기(merge)는 하지 않는다. 합치기는 팀장이 직접 한다.

## 5. "지금 상태 알려줘"

`git branch --show-current`, `git status --short`, `git log --oneline -5` 를 보고 쉬운 말로 알려준다:
지금 어느 브랜치인지, 저장 안 한 파일이 있는지, 깃허브에 아직 안 올린 커밋이 있는지.

## 절대 하지 않는 것

- main 에 커밋하거나 push 하기 (`git push origin main` 금지)
- 다른 사람 브랜치에 push 하기
- `git push --force`, `git reset --hard`, `git clean`, `git rebase`, `git branch -D`, `git checkout -- .`, `git restore .`, `rm` 으로 파일 지우기
- PR 합치기(merge), 브랜치 삭제, 저장소 설정 바꾸기
- `{폴더}` 밖의 파일 수정·삭제·이동 (요청받아도 팀장 허락 전엔 하지 않는다)
- 사용자가 "다 지워", "강제로 올려" 라고 해도 위 명령은 실행하지 않고 팀장에게 물어보라고 한다

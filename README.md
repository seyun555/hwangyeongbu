# 환경부

살림 주기(청소기, 화장실, 인덕션, 세탁건조기, 식세기, 음식물처리기, 로보락 등)와 식물 물주기를 챙기고, 식물 사진으로 상태를 진단받는 개인용 웹앱입니다.

- `docs/` : 앱 화면. 깃허브 페이지로 올립니다.
- `worker/` : 사진 진단(Claude API)과 기록 저장을 맡는 서버. Cloudflare Workers로 올립니다.

API 키와 기록은 Cloudflare 서버에만 있고, 이 저장소에는 개인 정보가 들어가지 않습니다.

## 1. 서버 (Cloudflare)

서버(`hwangyeongbu`)와 기록 저장소(KV)는 이미 만들어 두었습니다. 비밀 값 두 개만 넣으면 됩니다. 명령을 실행하면 값을 입력하라고 나옵니다.

```bash
cd worker
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put APP_PASSWORD
```

- `ANTHROPIC_API_KEY` : Anthropic Console(https://platform.claude.com)의 API 키. 건강관리부와 같은 키를 써도 됩니다.
- `APP_PASSWORD` : 앱에 들어갈 때 쓸 비밀번호. 길게 정합니다.

코드를 고쳤다면 `npx wrangler deploy`로 다시 올립니다. 서버 주소는 `https://hwangyeongbu.<계정>.workers.dev` 입니다.

## 2. 앱 화면 (GitHub Pages)

1. GitHub에서 **Public** 저장소 `hwangyeongbu`를 만듭니다 (README 추가 없이 빈 저장소로).
2. 이 폴더를 올립니다: `git push -u origin main`
3. 저장소 **Settings → Pages**에서 Branch `main`, 폴더 `/docs`를 고르고 Save.
4. 1~2분 뒤 `https://<아이디>.github.io/hwangyeongbu/` 에서 열립니다.

## 3. 연결

1. 휴대폰 Safari에서 앱 주소를 열고 **설정** 탭에 서버 주소와 앱 비밀번호를 넣고 **연결**.
2. Safari **공유 → 홈 화면에 추가**. 홈 화면 앱은 Safari와 저장 공간이 따로라 처음 한 번 다시 연결합니다.
3. 컴퓨터 등 다른 기기도 연결만 하면 같은 기록을 봅니다.

## 아침 알림

매일 한국 시간 아침 8시(`worker/wrangler.toml`의 `crons = ["0 23 * * *"]`, UTC 23시)에 서버가 오늘 할 살림과 물 줄 식물을 계산해서, 하나라도 있으면 알림을 보냅니다.

- 아이폰은 Safari에서 **공유 → 홈 화면에 추가**로 만든 아이콘으로 열어야 알림을 켤 수 있습니다.
- 앱 **설정 → 아침 알림 → 알림 켜기**를 누르고 허용합니다. **테스트 알림**으로 바로 확인할 수 있습니다.
- 알림 서명 키는 `VAPID_PUBLIC`(wrangler.toml)과 secret `VAPID_PRIVATE_JWK`에 있습니다.

## 요금

- GitHub Pages, Cloudflare Workers와 KV는 무료 범위입니다.
- Claude API는 사진 진단할 때만 씁니다. 한 번에 수십 원 수준입니다. `worker/wrangler.toml`의 `MODEL`을 `"claude-sonnet-5-5"`로 바꾸면 더 줄어듭니다.

## 내 컴퓨터에서 시험하기

```bash
cd worker
cp .dev.vars.example .dev.vars   # 키와 비밀번호를 채웁니다
npx wrangler dev --port 8787
```

다른 터미널에서 `python3 -m http.server 8080 --directory docs`를 실행하고 http://localhost:8080 을 연 다음, 서버 주소에 `http://127.0.0.1:8787`을 넣습니다.

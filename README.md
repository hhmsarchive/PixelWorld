# PLAVE World

버추얼 아이돌 그룹 PLAVE를 소개하는 게임형 위키 웹사이트입니다.
Node.js와 Express 서버가 웹페이지를 제공하고, 멤버 투표 데이터를 처리·저장합니다.

## 기술

- 화면: HTML, CSS, JavaScript (Canvas, Web Audio API, localStorage, IntersectionObserver)
- 서버: Node.js, Express
- 데이터 저장: JSON 파일 (`data/votes.json`)

## 폴더 구조

```
plaves-world/
├─ server.js        Express 서버 (웹페이지 제공 + API)
├─ votes.js         투표 데이터 처리와 저장 (파일 읽기/쓰기)
├─ package.json     프로젝트 정보와 실행 명령
├─ public/          웹사이트 파일 (HTML, CSS, JS, 이미지, 영상)
│   ├─ index.html       시작 화면
│   ├─ menu.html        메인 메뉴 (XP 바, 배지)
│   ├─ members.html     멤버 카드, 팝업, 목소리 듣기, 멤버 투표
│   ├─ how-it-works.html  버추얼 그룹은 어떻게 작동할까? (클릭하는 무대 그림, 영상 팝업)
│   ├─ play.html        놀이터 (퀴즈, 카드 뽑기, 케미 라인, 플리 사전)
│   ├─ play-data.js     놀이터 데이터 (질문, 카드, 조합 이름, 단어)
│   └─ play-logic.js    놀이터 계산 코드 (퀴즈 점수, 카드 뽑기 등)
├─ test/            테스트 코드
└─ data/            투표 파일 (서버가 자동으로 만듦, GitHub에는 올리지 않음)
```

## 로컬에서 실행하기

Node.js 18 이상이 필요합니다.

```
npm install
npm start
```

브라우저에서 http://localhost:3000 을 엽니다.
테스트: `npm test`

## API

| 주소 | 설명 |
|------|------|
| `GET /api/votes` | 멤버별 득표 수, 전체 투표 수, 마지막 투표 시각을 보냅니다. |
| `POST /api/vote` | 본문 `{"member": "yejun"}`. 해당 멤버에게 1표를 더합니다. |
| `GET /api/quiz` | 퀴즈 결과로 각 멤버가 나온 횟수와 전체 횟수를 보냅니다. |
| `POST /api/quiz` | 본문 `{"member": "noah"}`. 퀴즈 결과 1건을 더합니다. 같은 IP는 10초에 한 번만 보낼 수 있습니다. |
| `GET /health` | 서버 상태 확인 (`{"status":"ok"}`) |

멤버 이름은 `yejun`, `noah`, `bamby`, `eunho`, `hamin` 중 하나입니다.

- 목록에 없는 멤버 이름은 400 오류로 거절합니다.
- 같은 IP 주소는 30초에 한 번만 투표할 수 있습니다 (429 오류).
- 브라우저에서도 localStorage에 투표 기록을 남겨서 한 번만 투표하게 합니다.

## 데이터 처리와 저장

| 데이터 | 저장 위치 | 설명 |
|--------|-----------|------|
| 퀴즈 결과 통계 | 서버의 `data/quiz.json` | 퀴즈를 끝낸 방문자에게 어떤 멤버가 나왔는지 횟수만 저장합니다. 개인 정보나 답변 내용은 저장하지 않습니다. |
| 멤버 투표 | 서버의 `data/votes.json` | 모든 방문자가 같은 결과를 봅니다. 쓸 때 임시 파일에 먼저 저장한 뒤 이름을 바꿔서, 도중에 서버가 멈춰도 파일이 깨지지 않습니다. |
| 방문한 화면, XP | 방문자 브라우저의 localStorage | 방문자 개인의 기록입니다. |
| 시작 화면 효과 표시 | 브라우저의 sessionStorage | 탭을 닫으면 사라집니다. |
| 투표 여부 | 브라우저의 localStorage | 한 브라우저에서 한 번만 투표하게 합니다. |
| 모은 카드 | 브라우저의 localStorage | 카드 뽑기에서 모은 카드의 번호 목록입니다. |

## 클라우드 배포 (Render)

1. 이 폴더를 GitHub 저장소에 올립니다. (`node_modules`, `data`는 올리지 않습니다. `.gitignore`에 들어 있습니다.)
2. https://render.com 에 GitHub 계정으로 가입합니다.
3. **New → Web Service**를 누르고 저장소를 연결합니다.
4. 설정: Runtime `Node`, Build Command `npm install`, Start Command `npm start`, Instance Type `Free`.
5. **Create Web Service**를 누릅니다. 배포가 끝나면 `https://(이름).onrender.com` 주소가 생깁니다.
6. 이후 GitHub에 코드를 올리면 자동으로 다시 배포됩니다.

### 주의사항

- 무료 인스턴스는 한동안 접속이 없으면 잠들고, 다시 접속하면 깨어나는 데 시간이 걸릴 수 있습니다.
- 무료 인스턴스의 파일은 서버가 다시 시작되거나 다시 배포되면 사라집니다. 그래서 `data/votes.json`의 투표 결과도 초기화될 수 있습니다. 결과를 계속 보관하려면 영구 디스크나 데이터베이스가 필요합니다.
- GitHub Pages는 서버를 실행하지 못하므로, GitHub Pages 주소에서는 투표 기능이 작동하지 않습니다 (화면에 안내 문구가 나옵니다).

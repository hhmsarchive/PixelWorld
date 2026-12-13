# PLAVE World (PixelWorld)

버추얼 아이돌 그룹 PLAVE를 소개하는 게임형 위키 웹사이트입니다.
Node.js와 Express 서버가 웹페이지를 제공하고, 멤버 투표와 퀴즈 결과 데이터를 처리하고 저장합니다.

- GitHub 주소: https://github.com/hhmsarchive/PixelWorld
- 홈페이지 주소 (Render에 배포): https://pixelworld-3h7d.onrender.com

> 무료 Render 서버는 한동안 접속이 없으면 잠듭니다. 처음 접속할 때 1분 정도 걸릴 수 있습니다.

## 화면 구성

| 화면 | 파일 | 내용 |
|------|------|------|
| 시작 화면 | `public/index.html` | 밤하늘 배경, 질문과 시작 버튼, 로딩 바, 흰 빛 효과 |
| 메인 메뉴 | `public/menu.html` | 세 가지 메뉴, XP 바, 탐험가 배지 |
| 멤버 | `public/members.html` | 뒤집는 멤버 카드(한국어), 단어 팝업(미리보기와 영상), 유튜브 목소리 듣기, 멤버 투표 |
| 버추얼 그룹은 어떻게 작동할까? | `public/how-it-works.html` | 클릭하는 무대 그림과 영상 팝업, 모션 캡처 체험, 자세한 설명 |
| 놀이터 | `public/play.html` | 퀴즈(나와 닮은 멤버는?), 카드 뽑기, 케미 라인, 플리 사전 |

모든 화면에는 뒤로, 메뉴(지구 아이콘), 다음 버튼이 있고, 마우스 커서는 PLAVE 응원봉을 모티브로 한 픽셀 아트입니다.

## 기술

- 화면: HTML, CSS, JavaScript (Canvas, SVG, Web Audio API, localStorage, sessionStorage, IntersectionObserver, 유튜브 임베드 플레이어)
- 서버: Node.js, Express
- 데이터 저장: JSON 파일 (`data/votes.json`, `data/quiz.json`)
- 테스트: Node.js 테스트 러너 (`node --test`)
- 배포: GitHub, Render

## 폴더 구조

```
PixelWorld/
├─ server.js          Express 서버 (웹페이지 제공 + API)
├─ votes.js           투표와 퀴즈 결과의 처리와 저장 (JSON 파일 읽기/쓰기)
├─ package.json       프로젝트 정보와 실행 명령
├─ package-lock.json  설치되는 패키지 버전 기록
├─ test/              테스트 코드 (투표 저장, 놀이터 계산, API)
├─ data/              저장 파일 (서버가 자동으로 만듦, GitHub에는 올리지 않음)
└─ public/            웹사이트 파일 (서버가 보여주는 폴더)
    ├─ index.html, script.js        시작 화면
    ├─ menu.html, menu.js           메인 메뉴
    ├─ members.html, members.js     멤버 카드, 팝업, 목소리 듣기
    ├─ vote.js                      멤버 투표 화면
    ├─ how-it-works.html, how.js    무대 그림, 영상 팝업, 모션 캡처 체험
    ├─ play.html                    놀이터 화면
    ├─ play-data.js                 놀이터 데이터 (질문, 카드, 조합 이름, 단어)
    ├─ play-logic.js                놀이터 계산 코드 (퀴즈 점수, 카드 뽑기, 검색)
    ├─ play.js                      놀이터 화면 코드
    ├─ nav.js                       뒤로, 메뉴, 다음 버튼과 방문 기록
    ├─ stars.js                     밤하늘 그리기
    ├─ sound.js                     클릭 효과음
    ├─ debug.js                     주소 끝에 ?debug를 붙이면 오류를 화면에 표시
    ├─ style.css                    모든 화면의 디자인
    └─ images/
        ├─ members/                 멤버 사진
        ├─ pop/                     멤버 카드의 단어 팝업 영상
        ├─ how/                     무대 그림의 영상 팝업
        └─ cursor, earth, badge, stage 그림 파일
```

## 로컬에서 실행하기

Node.js 18 이상이 필요합니다.

```
npm install
npm start
```

브라우저에서 http://localhost:3000 을 엽니다. 테스트는 `npm test`로 실행합니다.
(유튜브 영상은 파일을 직접 열면 재생되지 않으므로, 서버 주소로 열어야 합니다.)

## API

| 주소 | 설명 |
|------|------|
| `GET /api/votes` | 멤버별 득표 수, 전체 투표 수, 마지막 투표 시각을 보냅니다. |
| `POST /api/vote` | 본문 `{"member": "yejun"}`. 해당 멤버에게 1표를 더합니다. 같은 IP는 30초에 한 번만 보낼 수 있습니다. |
| `GET /api/quiz` | 퀴즈 결과로 각 멤버가 나온 횟수와 전체 횟수를 보냅니다. |
| `POST /api/quiz` | 본문 `{"member": "noah"}`. 퀴즈 결과 1건을 더합니다. 같은 IP는 10초에 한 번만 보낼 수 있습니다. |
| `GET /health` | 서버 상태 확인 (`{"status":"ok"}`) |

멤버 이름은 `yejun`, `noah`, `bamby`, `eunho`, `hamin` 중 하나이며, 목록에 없는 이름은 400 오류로 거절합니다.

## 데이터 처리와 저장

| 데이터 | 저장 위치 | 설명 |
|--------|-----------|------|
| 멤버 투표 | 서버의 `data/votes.json` | 모든 방문자가 같은 결과를 봅니다. 쓸 때 임시 파일에 먼저 저장한 뒤 이름을 바꿔서, 도중에 서버가 멈춰도 파일이 깨지지 않습니다. |
| 퀴즈 결과 통계 | 서버의 `data/quiz.json` | 퀴즈를 끝낸 방문자에게 어떤 멤버가 나왔는지 횟수만 저장합니다. 개인 정보나 답변 내용은 저장하지 않습니다. |
| 방문한 화면, XP | 브라우저의 localStorage | 방문자 개인의 기록입니다. |
| 투표 여부 | 브라우저의 localStorage | 한 브라우저에서 한 번만 투표하게 합니다. |
| 모은 카드 | 브라우저의 localStorage | 카드 뽑기에서 모은 카드의 번호 목록입니다. |
| 시작 화면 효과 표시 | 브라우저의 sessionStorage | 탭을 닫으면 사라집니다. |

## 클라우드 배포 (Render)

1. 이 저장소를 GitHub에 올립니다. (`node_modules`, `data`는 `.gitignore`에 들어 있어 올리지 않습니다.)
2. https://render.com 에 GitHub 계정으로 가입합니다.
3. **New → Web Service**를 누르고 저장소를 연결합니다.
4. 설정: Runtime `Node`, Build Command `npm install`, Start Command `npm start`, Instance Type `Free`.
5. **Create Web Service**를 누르면 `https://(이름).onrender.com` 주소가 생깁니다.
6. 이후 GitHub에 코드를 올리면 자동으로 다시 배포됩니다.

## 알려진 한계

- 무료 Render 서버는 접속이 없으면 잠들고, 다시 접속하면 깨어나는 데 시간이 걸립니다.
- 무료 서버의 파일은 서버가 다시 시작되거나 다시 배포되면 사라집니다. 그래서 `data/votes.json`과 `data/quiz.json`의 결과가 초기화될 수 있습니다. 계속 보관하려면 영구 디스크나 데이터베이스가 필요합니다.
- GitHub Pages는 서버를 실행하지 못하므로, 그 주소에서는 투표와 퀴즈 통계가 작동하지 않습니다 (화면에 안내 문구가 나옵니다).

## 출처와 저작권

- 멤버 프로필, 별명, 케미 라인, 사전의 내용: 나무위키(CC BY-NC-SA 2.0 KR), PLAVE 공식 X, 위키백과의 내용을 짧게 다시 썼습니다. 각 화면 아래에 출처를 표시했습니다.
- 멤버 사진, 팝업 영상, 콘서트 영상: © VLAST. 일부 영상은 예시 영상이며 팝업 아래에 출처를 표시했습니다.
- "버추얼 그룹은 어떻게 작동할까?" 화면의 설명: Epic Games, 코리아타임스, ACM CHI 2025 논문, Oneul Korea, BeautiPin의 내용을 짧게 다시 썼습니다.

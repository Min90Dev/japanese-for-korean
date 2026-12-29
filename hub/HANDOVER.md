# 통합 앱 시제품 인계 (Claude Code용)

작성 2026-12-28. 0.2(versionCode 2): 마루코짱 오프닝이 들어간 10편(ja-series v1.1)으로 다시 빌드. 0.3(versionCode 3, 2026-12-29): 한국어 고백 결말을 고친 3~10편(1.2)으로 다시 빌드, 공개 저장소 `Min90Dev/japanese-for-korean`의 `hub/`에 올림. Min이 구상한 "한 앱에 여러 이야기 + 단계별 스토리 팩 + 보상·골드·꾸미기"를 미리 만져 보고 주변 시험자에게 보여 주려고 만든 **시제품**입니다. 일본어 시리즈 10편(`../ja-series/`)을 다섯 편씩 두 앱으로 묶었습니다.

## 결과물 (`dist/`)

| 앱 | 파일 | 패키지 | 들어 있는 편 | 무료 | 스토리 팩(잠김) |
|---|---|---|---|---|---|
| 통해 모음집 1 | `tonghae-hub1.apk` / `.html` | `net.ssumtong.hub.one` | 1 에도 찻집, 2 요괴 온천 료칸, 3 대학 추리 동아리, 4 우주 정거장, 5 오사카 요리 대결 | 1, 2 | 3, 4, 5 |
| 통해 모음집 2 | `tonghae-hub2.apk` / `.html` | `net.ssumtong.hub.two` | 6 연예기획사 매니저, 7 던전 용사 파티, 8 신들의 신사, 9 고양이 섬, 10 철도 여행 | 9, 10 | 6, 7, 8 |

- APK: 권한 없음(인터넷·마이크 없음), Android 7+, 서명 v2 검증 통과. APK 안 `assets/index.html`은 `dist`의 HTML과 같음.
- HTML 한 파일로도 그대로 돌아감(오프라인).
- 서명 키는 새로 만들었고 `keys/hub1`, `keys/hub2`에 있음. **source 밖, 어디에도 올리지 말 것.** 같은 키로 서명해야 설치된 앱이 업데이트됨.
- 기존 10편 앱과 패키지·저장 키가 겹치지 않음(시험 기기에 같이 깔아도 됨). 단, 같은 앱 안에서 각 편은 원래 저장 키를 그대로 씀.

## 구조

```
hub-prototype/
  source/
    hubs.json            모음집 설정(이름, 패키지, 들어갈 편, 무료 편, 색) + 편마다 테마(옷, 소품 이름)
    games/NN.html        ja-series 각 편 dist HTML의 복사본 (편 엔진은 손대지 않음)
    build/extract.mjs    편 HTML을 헤드리스로 열어 build/data/NN.json 생성 (저장 키, 결말 목록, 루트 인물·얼굴 그림, 8장 시작 쪽, 첫 화면 그림, 글 난이도)
    build/build.mjs      모음집 HTML 만들기 (src/hub.html + avatar.js + hub.js + 데이터 + 편 HTML 문자열)
    build/icon.mjs       런처 아이콘
    build/apk/           build.sh, tmpl/Main.java, axml.py, Sign.java (시리즈와 같은 SDK 없는 방식)
    src/hub.html         화면 틀과 CSS(테마 4개)
    src/hub.js           모음집 로직 전부
    src/avatar.js        캐릭터 꾸미기 SVG
    tests/hub.mjs        헤드리스 크롬 실제 플레이 검사, tests/lib.mjs
  dist/  keys/  screens/  HANDOVER.md
```

## 동작 방식 (중요)

- **각 편은 원래 HTML 그대로 iframe(srcdoc)으로 엽니다.** srcdoc은 부모와 출처가 같아서 localStorage를 같이 씁니다. 그래서 모음집이 각 편의 저장(`<키>.v1` 진행, `<키>.meta.v1` 앨범·단어장)을 그대로 읽어 결말 수·만난 인물·이어하기를 셉니다.
- 편과의 연결은 편 엔진의 `window.__G`(newState, goPage, st, meta)와 `window.__back`뿐입니다. 편 쪽에 넣는 것은 `#sQuit`(앱 종료 버튼) 숨기는 CSS 한 줄뿐.
- 안드로이드 뒤로 가기: 모음집의 `__back`이 편 화면이 열려 있으면 편의 `__back`을 부르고, 편이 첫 화면이면 모음집으로 돌아옵니다(편이 앱을 끄지 않게).
- 진행 감시는 편이 열려 있는 동안 0.5초마다(`tick`).

## 들어간 기능 (첫 형태)

1. **이야기 고르기**: 다섯 편 카드(첫 화면 그림, 단계, 결말 x/50, 만난 인물, 단어 수), 내 단계 이야기를 먼저 보여 줌. 처음 열면 그 편 오프닝이 그대로 나옴.
2. **단계(입문·초급·초중급)**: 편마다 글 난이도로 자동 계산. 점수 = 한자 비율×100 + (일본어 칸 평균 길이 − 10). 4 미만 입문, 8 미만 초급, 그 위 초중급. 결과: 입문 1·2·9, 초급 3·4·10, 초중급 5·6·7·8. **문장 길이·한자 비율로만 잰 값이라 원어민·교사 검토 전**.
   - 설정의 "내 단계"에 따라 바뀌는 것: 추천 순서, 체험 가능한 편(같은 단계·한 단계 위), 편을 열 때 후리가나·읽기 속도(입문: 켬·0.7배, 초급: 켬·0.9배, 초중급: 끔·0.9배).
   - **선택지 문장 자체를 단계별로 바꾸는 것은 아직 없음.** 이야기 글에 단계별 대안 문장을 넣고 엔진이 고르게 해야 함(통합 엔진 작업 때).
3. **골드**: 플레이로만 얻음, 팔지 않음(Min 결정). 쪽을 넘길 때 30% 확률로 5~20골드(플레이마다 고정된 씨앗 + 쪽 ID로 정해서 다시 열어도 같은 쪽에서 두 번 안 나옴), 정답 +3, 도전 성공 +10, 새 결말 +50, 그 편 첫 결말 +100, 네 인물 결말 모두 +300(한 번).
4. **보상(모두 정해진 조건, 무작위 뽑기 없음)**: 결말 합계 1·3·6·10·15·25개에 머리 장식·얼굴 장식·머리 색. 편마다 결말 3개 → 그 편 옷(기모노, 유카타, 탐정 코트, 우주복, 요리사복, 매니저 정장, 용사 망토, 신사 옷, 고양이 후드, 차장 제복), 결말 8개 → 그 편 소품.
5. **결말 체험 티켓**: 결말 3개마다 1장. 같은 단계 또는 한 단계 위 편에서 인물을 골라 그 루트 **8장(마지막 장)부터 결말까지 한 번** 플레이. 시작 상태는 그 루트 호감이 문턱+6, 정답률 100%라 좋은 결말도 가능. 체험이 끝나면 그 편 저장(진행·앨범)을 체험 전으로 되돌리고, 결말 수에는 안 셈. 인물은 컬렉션에 '체험'으로 표시. 결말 전에 그만두면 티켓 돌려줌. 앱이 체험 중에 꺼지면 다음 실행 때 되돌림.
6. **컬렉션**: 편마다 네 인물 카드(결말을 보면 열림, 얼굴 그림은 편의 그림을 그대로 뽑은 것), "내가 플레이한 모습"(편마다 첫 결말 때 꾸민 모습 저장, 다시 찍기 가능).
7. **꾸미기(DIY)**: 피부·머리 모양·머리 색·눈·옷·머리 장식·얼굴 장식·소품. 잠긴 것은 얻는 법 표시. 이름은 결말 체험에서 쓰임(각 편 이름은 그 편 첫 화면에서 따로 정함).
8. **상점(시험용)**: 맨 위에 "실제 결제 없음" 표시. 스토리 팩은 단계별로 묶어 "시험 구매" 버튼(누르면 이 기기에서만 바로 열림). 골드로 사는 꾸미기 아이템 10개, 테마 3개(가격 고정). 골드 충전 상품 없음.

## 일부러 흉내만 낸 것 (실제 출시 전에 바꿀 것)

- **결제**: Play Billing 없음. `shopTab()`의 `data-buy`가 `S.unlocked[id] = 'test'`만 씀. 실제로는 Play Billing 라이브러리(네이티브 쪽) + 구매 확인(가능하면 서버 검증) + 복원.
- **보관**: 모든 것이 기기 localStorage. 다른 기기·재설치에서 이어지지 않음, 조작 가능.
- **스토리 추가 배포(DLC)**: 지금은 다섯 편이 앱 안에 다 들어 있고 잠금만 걸림. 주기적으로 새 이야기를 내려면 앱 업데이트로 넣거나, 이야기 데이터를 내려받는 구조(인터넷 권한 필요 → 시리즈의 "권한 없음" 약속과 부딪힘, Min 결정 필요).
- **단계별 선택지**: 위 2번.
- 각 편 엔진이 다섯 갈래라 모음집은 편을 통째로 iframe에 넣는 방식. 통합 엔진(`../ja-series/HANDOVER.md` 4절)이 생기면 이야기 데이터만 모음집에 넣고 iframe을 없애는 게 맞음(용량 1/3 이하, 보상 연결이 훨씬 쉬움).

## 빌드와 검사

```
cd source
node build/extract.mjs           # 편 HTML이 바뀌었을 때만 (games/NN.html을 새로 복사한 뒤)
node build/build.mjs all         # dist/tonghae-hub1.html, tonghae-hub2.html
bash build/apk/build.sh hub1     # APK (HTML도 같이 만듦), hub2도 같게
node tests/hub.mjs hub1          # 헤드리스 실제 플레이 32개 항목, screens/에 화면
node tests/hub.mjs hub2
node tests/maruko.mjs hub1        # 각 편 오프닝에 마루코짱
```

도구: Node 18+, JDK 17+, Python 3, `TOOLS`(기본 `/home/user/tools`)에 android.jar 4.1.1.4, dx.jar(dalvik-dx 16.0.1), apksig.jar 2.3.0. 헤드리스: Playwright + `@sparticuz/chromium`(경로는 `tests/lib.mjs`의 환경 변수로 바꿈). Maven Central이 요청 제한을 걸면 `maven-central.storage-download.googleapis.com/maven2` 미러에서 받으면 됨.

검사 결과(2026-12-28): 두 모음집 모두 통과. 스크립트 오류 0, 외부 네트워크 요청 0. hub2에서 "컬렉션에 체험 인물 표시"가 한 번 실패했다가 다시 돌린 두 번은 통과(타이밍 문제로 보임, 원인 확인 안 함). **실제 안드로이드 기기에서는 시험하지 않음**: 특히 WebView 안 iframe에서 TTS 다리(`Android.speak`)와 뒤로 가기가 기대대로 되는지 기기에서 확인할 것.

## 다음 단계

- 마루코짱 오프닝: 0.2에 반영함(ja-series v1.1 dist HTML 복사 → extract → build → APK). `tests/maruko.mjs <hub>`가 모음집 안에서 다섯 편 오프닝을 재생해 마루코짱이 나오는지 확인. 앞으로 편이 바뀌면 같은 순서로 다시 빌드하고 hubs.json의 versionCode를 올릴 것.
- 저장 키: 모음집 `ssumtong-hub1.v1` / `ssumtong-hub2.v1`. 바꾸면 시험자 진행이 끊김.
- 편 저장 키와 쪽 ID는 원래 편과 같으므로 바꾸지 말 것(`../ja-series/CLAUDE.md`).

## 0.3 (2026-12-29 KST)

- 3~10편 dist HTML(1.2, 한국어 고백 결말 수정)을 `source/games/`에 다시 복사 → `extract.mjs` → `build.mjs all` → APK 둘. 1·2편은 그대로. 같은 키·패키지·모음집 저장 키.
- 검사: `tests/hub.mjs hub1`·`hub2` ALL PASS, `tests/maruko.mjs hub1`·`hub2` 10편 모두 마루코짱 통과, 스크립트 오류 0, 외부 요청 0. APK 서명(v2) 같은 인증서, APK 안 HTML = dist HTML. 실제 기기 시험은 아직.
- 공개: 저장소 `hub/`에 APK·HTML·소스(키 제외)·이 문서.

## 아이폰 버전 (2026-12-29 KST)

APK는 그대로(0.3, versionCode 3). 같은 모음집 HTML에 아이폰용 부분만 더한 **홈 화면 웹 앱(PWA)** 과 **앱스토어용 Capacitor 프로젝트**를 만들었음.

- `source/build/web.mjs` → `web/` (저장소에서는 `hub/web/`): `index.html`(두 모음집 고르기 + 설치 안내), `hub1/`·`hub2/`마다 `index.html`, `manifest.webmanifest`, `sw.js`, 아이콘(180·192·512·maskable 512·1024).
  - 더하는 것: 매니페스트·apple 메타·아이콘 링크, CSP에 `manifest-src`·`worker-src 'self'`·`img-src 'self'`, `src/web/web.css`(노치·홈 막대 safe-area 여백, 글씨 자동 확대·튕김·두 번 탭 확대 막기), `src/web/web-parent.js`(서비스 워커 등록, 저장 보존 요청, 사파리 뒤로 가기 때 이야기·창만 닫고 모음집에 남기, 사파리에서 처음 열면 "홈 화면에 추가" 안내), `src/web/web-game.js`(편 iframe 안에 넣는 읽어주기 다리).
  - 읽어주기 다리: 편 엔진은 `window.Android`가 있으면 그것을 먼저 쓰므로, speechSynthesis로 같은 모양(`ttsState`, `speak`, `exit`)을 만들어 줌. 사파리가 목소리 목록을 늦게 주는 문제(목록이 비면 lang만 정해 읽음)와 cancel 바로 뒤 speak를 버리는 문제(읽는 중일 때만 멈추고 80ms 뒤 읽음)를 피함. 편 코드는 손대지 않음. 이 파일은 `String.replace`의 바꿀 문자열로 들어가므로 달러 기호 금지(빌드가 막음).
  - 모음집 쪽 연결은 hub.js의 `const inject = ...` 한 줄 뒤에 `+ (window.WEB_GAME_INJECT || '')`를 붙이는 문자열 바꾸기. 그 줄이 바뀌면 빌드가 멈추게 해 둠.
  - 서비스 워커: 캐시 이름 `tonghae-hub1-web-<해시>` / `tonghae-hub2-web-<해시>`, 자기 접두사 캐시만 지움(같은 주소의 `jamahou-` 등은 안 건드림). 파일 내용이 바뀌면 해시가 바뀌어 다음 실행 때 새 버전.
  - 저장 키는 APK와 같음(`ssumtong-hub1/2.v1`, 각 편 원래 키). 아이폰 홈 화면 앱은 사파리 탭과 저장이 따로임.
- `source/tests/web.mjs <web폴더>`: localhost에 띄워 서비스 워커·오프라인 다시 열기·저장 유지·오프라인 편 열기·읽어주기 다리(편의 🔊 버튼 포함)·입력칸 16px 이상·뒤로 가기·safe-area·오류 0·바깥 요청 0. `BROWSER=webkit`(아이폰 15) 또는 `chromium`.
- `ios-app/`: Capacitor 8.7.2. `scripts/prepare.mjs <hub>`가 `../web/<hub>`를 `www/`로 복사하고 설정을 만듦. 자세한 건 `ios-app/README.md`.
- `.github/workflows/hub-ios.yml`: WebKit 검사 + 서명 없는 IPA 두 개(결과물로만, 릴리스 없음).
- 다시 만들기: `node build/build.mjs all` 뒤 `node build/web.mjs`, 그리고 `web/`을 저장소 `hub/web/`에 복사.

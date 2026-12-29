# 인계 메모: 말은 몰라도 차는 통해! (썸통 일본어 시리즈 1)

Claude Code 프로젝트로 옮겨 이어서 만들 사람(사람이든 Claude든)을 위한 메모입니다. 이 폴더 하나로 다시 빌드할 수 있습니다.

## 한눈에

- **무엇:** 한국어 화면 + 일본어 대사(한자에는 읽는 법)로 일본어를 배우는 갈림길 만화 게임. 에도 찻집 타임슬립.
- **주인공:** 도쿄 여행 중인 한국인 회사원(24살, 기본 이름 수아). 무대: 에도 시대 하나카와 동네의 찻집 "쓰바키야".
- **공략 인물(모두 성인, 창작):** 세이주로(A, 26, 비단 가게 젊은 주인) · 구로(K, 28, 떠돌이 무사) · 유키노조(R, 25, 가부키 배우) · 다쓰(Z, 27, 동네 소방수).
- **조연:** 우메 아주머니(T, 찻집 주인) · 미케(M, 삼색 고양이) · 오코토(Q, 옆집 경단 가게) · 구로다야(G, 거리를 사들이려는 환전상) · 구로다야 부하(V) · 겐시치 대장(O, 포졸) · 마을 사람(W) · 박물관 안내원(tv).
- **분량:** 본편 164쪽(한 쪽에 4~6칸) + 결말 50개(루트 4개 × 11 + 특별 6). 한 판에 약 55~63쪽.
- **배우는 방식:** 쪽마다 일본어 한 줄 뜻 맞히기(4지선다) → 한국어로 대답 고르기(가끔 배운 일본어로 말하기) → 다음 쪽. 오늘의 단어는 단어장에 모인다.
- **이 편만의 장치:** "손님 응대" 도전(!s): 찻집·가게에서 쓰는 말(いらっしゃいませ, はい、ただいま, しょうしょう おまちください, まけて 등)을 고르면 손님이 웃고, 틀리면 엉뚱한 말이 일으킨 소동 쪽을 거쳐 간다.
- **오프닝:** 첫 실행 때 30초 남짓의 애니메이션 오프닝(그림이 천천히 움직이는 장면 + 일본어 대사 + 한국어 자막, 기기에 일본어 음성이 있으면 읽어 줌). 건너뛰기 버튼, 화면을 누르면 다음 장면, 처음 화면·메뉴의 "오프닝 다시 보기"로 다시 재생. 동영상 파일이 아니라 SVG + CSS 애니메이션이라 인터넷 없이 동작한다.
- **배포물:** `dist/edochaya.html`(한 파일, 브라우저에서 바로 열림) · `dist/edochaya.apk`(안드로이드 7 이상, 패키지 `net.ssumtong.ja.edo`, 앱 이름 "차는 통해", 권한 없음).

## 폴더 구조

```
01-edo/
  dist/            완성본 (HTML 한 파일, APK)
  screens/         화면 예시 (처음 화면, 오프닝, 본편 쪽, 결말)
  HISTORY.md       개발 히스토리 / HANDOVER.md 이 문서
  keys/            APK 서명 키 (비공개! source/에 넣지 않는다. 같은 키로 서명해야 설치된 앱이 업데이트된다)
  source/          다시 만들 때 필요한 전부
    game.json      패키지 이름, 앱 이름, 파일 이름, 서명 별칭, 버전
    src/index.html 화면 틀과 CSS (오프닝 CSS 포함). <!--HEAD--> <!--TITLE--> <!--SCRIPTS--> /*FONT*/ 자리에 빌드가 끼워 넣는다
    src/js/game.js 이 게임만의 설정: 저장 키, 플래그 이름, 하트 색, 호감 문턱값, 첫 화면 그림, 인물 표(그림 정의)
    src/js/i18n.js 화면 문구(한국어)와 반응 말풍선(REACT)
    src/js/art.js  SVG 그림 엔진: 인물(머리·기모노·장식), 배경, 칸 그리기, 오프닝용 'op' 배치  ← 시리즈 공통
    src/js/book.js 쪽·장·결말 잇기와 결말 고르는 규칙                                         ← 시리즈 공통
    src/js/app.js  화면 엔진: 읽기, 뜻 맞히기, 대답, 도전, 저장, 앨범, 단어장, 설정, 오프닝  ← 시리즈 공통
    src/story/*.txt       이야기 글 (아래 문법)
    src/story/order.json  읽는 순서 (c1, c3, routeA, routeK, routeR, routeZ, endings)
    src/story/opening.json 오프닝 장면
    build/parse.js  이야기 글 → 데이터
    build/build.js  한 파일 HTML 만들기 (쓰인 일본어 글자만 잘라 Noto Sans JP를 넣음)
    build/icon.mjs  게임 그림으로 앱 아이콘 만들기
    build/fontsrc/  Noto Sans JP 조각(OFL 1.1, LICENSE 포함)
    build/apk/      APK 만들기 (build.sh, axml.py, Sign.java, template/Main.java, res/mipmap/ic_launcher.png)
    tests/validate.mjs 구조 검사 + 무작위 플레이로 결말 도달 확인
    tests/quick.mjs    헤드리스 브라우저: 오프닝, 루비, 루트, 결말 화면
    tests/full.mjs     헤드리스 브라우저: 실제 버튼을 눌러 처음부터 결말까지 여러 판
    tests/lib.mjs      테스트 공통(브라우저·글꼴 위치는 환경 변수로 바꿀 수 있음)
```

`src/js/app.js`, `art.js`, `book.js`, `build/*`, `tests/*`는 1편과 2편에서 똑같다. Claude Code 프로젝트에서는 이것들을 `engine/`으로 빼고 게임마다 `game.json`·`game.js`·`i18n.js`·`story/`만 두는 구조를 추천한다(아래 TODO).

## 필요한 도구

- Node.js 18 이상 (빌드·검사)
- Python 3 + `fonttools`, `brotli` (`python3 -m pip install fonttools brotli`, 글꼴 자르기에 `pyftsubset` 사용)
- JDK 17 이상 (`javac`, `java`, `keytool`) — APK
- APK 도구 3개(Maven Central): `com.google.android:android:4.1.1.4`(android.jar), `com.jakewharton.android.repackaged:dalvik-dx:16.0.1`(dx.jar), `com.android.tools.build:apksig:2.3.0`(apksig.jar). 한 폴더에 두고 `TOOLS=그폴더`로 알려 준다(기본 `/home/user/tools`).
- 화면 검사만: Playwright + 크로미움. 지금 스크립트는 `@sparticuz/chromium`(기본 `/home/user/t/node_modules/...`)과 Playwright(기본 `/opt/node-tools/...`)를 쓴다. 다른 환경이면 `CHROMIUM_PKG`, `PLAYWRIGHT`, `KR_FONT`(테스트 화면용 한국어 글꼴, 없으면 생략) 환경 변수로 바꾸거나 `tests/lib.mjs`를 일반 `playwright` 설치에 맞게 고친다.

## 만들기와 검사

`source/` 안에서:

```
node build/parse.js                 # 요약: 장 24, 본편 164, 결말 50
node tests/validate.mjs 30000       # 구조 검사 + 무작위 3만 판으로 결말 50개가 다 나오는지
node tests/validate.mjs 30000 --hi  # 루트별 호감 분포 → game.js의 hi 문턱값 맞추기
node build/build.js                 # ../dist/edochaya.html
bash build/apk/build.sh             # ../dist/edochaya.apk (+ 같은 HTML을 dist에도 복사). 서명 확인까지 한다
node tests/quick.mjs                # 오프닝·루비·결말 화면 (tests/shots/q-*.png)
node tests/full.mjs                 # 버튼으로 6판 플레이 (약 10분, tests/shots/f-*.png)
node build/icon.mjs [배경]          # 아이콘 다시 그리기 (dist HTML이 먼저 있어야 함)
```

빌드는 결정적이다: 같은 소스면 같은 HTML이 나오고, APK 안의 `assets/index.html`은 `dist`의 HTML과 바이트까지 같다.

## 이야기 글 문법 (src/story/*.txt, 한 줄에 하나)

```
# 주석
== 키 | 1장 | 장 제목                     장 시작 (키: c1 c2 c3 c4, 루트는 A5 A6 A7A A7B A8 …)
=== 무리 이름                             결말 무리 시작 (endings.txt)
@쪽ID bg=배경 cast=A:h,me:n [n=다음쪽]     새 쪽 (cast는 기본 인물:표정, 칸 그림의 기본값)
n 나레이션                                 한국어 나레이션 ({N}은 주인공 이름, {N은} {N이} 처럼 조사도 자동)
me:o 생각                                  주인공의 한국어 생각. 'jp|뜻'이면 일본어로 말함 (mg = 기모노 입은 주인공)
*A:c 日本語[にほんご]|뜻                     인물 대사. 앞의 * = 뜻 맞히기 문제 칸 (쪽마다 하나)
x ピカッ|번쩍  {cast=me:o}                효과음. 줄 끝 {bg=…;cast=…;close;wide}로 그 칸만 그림을 바꿈
? 오답1 | 오답2                            문제의 오답 두 개
w 光[ひかり]=빛 / 星[ほし]=별                오늘의 단어
r 한국어 대답 [> 일본어로 하는 말] | 효과 | 반응(인물:REACT키) | 갈 쪽
!s 正解=뜻 | 오답1 / 오답2 / 오답3 [| 안내 문구]   일본어로 말하기 도전 (실패하면 쪽ID+f 쪽을 거쳐 감)
t 결말 제목 / h 결말 힌트
```

- 한자는 반드시 `漢字[よみ]`로 읽는 법을 붙인다(검사가 잡아낸다). 일본어 칸에 한글을 쓰지 않는다(한국어 발음은 カタカナ로: サランヘ).
- **효과 토큰:** `A2`(호감 +2, A/K/R/Z), 플래그 `tea1` 등 (`game.js`의 flags), `br:A|B`(7장 갈림), `fin:k|l|r`(고백 대답: 일본어/한국어/숨김), `route:A|K|R|Z|auto`, `mg`(기모노로 갈아입음).
- **갈 쪽:** 쪽ID, `ROUTE`(4장 끝, 고른 루트의 5장으로), `END`(8장 끝, 결말 고르기).
- **쪽 규칙(validate가 검사):** 본편 쪽은 4~6칸, 문제 칸 1개, 오답 2개, 단어 1개 이상, 대답 2개 이상(도전 쪽은 대답 대신 `!s`). 결말은 3~6칸, 제목·힌트.
- **이어지는 순서:** 같은 장 안에서는 다음 쪽으로, 장 끝은 다음 장 첫 쪽으로 자동 연결(루트 첫 장 `X5`와 `X8` 뒤는 연결 안 함). 7장 마지막 쪽은 `n=X8_01`로 8장에 잇는다. 도전 쪽: 성공하면 실패 쪽(ID+f) 다음 쪽으로, 실패하면 실패 쪽으로.

### 장 구조 (지금 분량)

- 공통 `c1.txt`(1·2장) · `c3.txt`(3·4장): 장마다 01~08 + 07(도전) 뒤에 07f(실패 쪽) = 9쪽 × 4장 = 36쪽. 4장 08쪽에서 루트 선택.
- 루트 파일마다 32쪽: 5장(01~06 + 04 도전 + 04f), 6장(01~06 + 03 도전 + 03f, 06에서 br:A/B), 7장A·7장B(각 01~05 + 03 도전 + 03f), 8장(01~05 + 03 도전 + 03f, 05에서 고백 fin).

### 결말 고르기 (book.js의 B.resolve)

호감이 높다 = 루트 인물 호감 ≥ `game.js`의 `hi.route[루트]`. 지금 값: A 40 · K 43 · R 43 · Z 46, 공통 7 (3만 판 시뮬레이션 중앙값).
번호 뜻: 1 진 엔딩(A 갈림 · 높은 호감 · 일본어 고백 · 이해도 80% · 도전 60% 이상), 2 높음·일본어, 3 높음·한국어, 4 높음·숨김, 5 낮음·일본어, 6 낮음·한국어, 7 낮음·숨김, 8~11 B 갈림 쪽. 특별: X1 모두(다른 셋도 공통 문턱 이상), X2 집으로(숨김 + 이해도·도전 낮음), X3 마스코트와 통역사(이해도 90% + 플래그[1] ≥ 7), X4 가게(료칸)를 물려받음(한국어 + 플래그[0] ≥ 6), X5 악당과 화해(숨김 + 플래그[2] ≥ 4), X6 꿈(3%). 플래그 순서는 game.js 주석대로 고정.

## 쪽·결말 늘리는 법

1. 해당 `.txt`에 `@새ID` 쪽을 넣는다. 같은 장 안이면 순서대로 이어진다. 다른 길로 보내려면 대답의 4번째 칸이나 `n=`을 쓴다.
2. 새 장은 `== 키 | N장 | 제목`. 루트 장 키는 `A5`처럼 끝 숫자 규칙을 지킨다(5 = 루트 시작, 8 = 마지막).
3. 결말을 늘리면 `book.js`의 `routeEnd` 표와 `HINT`, `resolve`를 같이 고친다. 앨범 번호는 endings.txt 순서.
4. `node tests/validate.mjs 30000`으로 "no issues"와 "endings reached 50 / 50"(늘린 수)을 확인한다. 안 나오는 결말이 있으면 효과 토큰 양이나 문턱값을 조정한다.
5. 저장 데이터 호환: 저장은 localStorage `ssumtong-ja-edo.v1`(진행)과 `.meta.v1`(결말·단어장·설정·오프닝 봤는지). 쪽 ID를 지우거나 바꾸면 그 쪽에 있던 이어하기는 처음 화면으로 돌아간다. ID는 바꾸지 말고 추가만 하는 걸 권한다.

## 오프닝 (src/story/opening.json)

```
[{ "bg": "배경", "cast": "A:h K:c", "cap": "위쪽 자막(선택)", "jp": "일본어 대사(선택)", "ko": "한국어 자막", "ms": 3400, "title": 1(제목 장면일 때) }, …]
```

- `app.js`의 `opening()`이 재생한다. 장면마다 Ken Burns 효과(kb1~3), 진행 막대, 🔊 켜고 끄기(설정 `opSound`), 건너뛰기, 마지막 장면의 "이야기 시작하기". 첫 실행 여부는 `meta.opSeen`.
- 그림은 `ART.panel(600, 900, bg, cast, 'op')`. 4명 이상이면 두 줄로 놓는다(세로 화면 양옆이 잘리므로).
- validate가 일본어 읽는 법과 인물 코드를 검사하고, 총 길이를 알려 준다(1편 11장면 36초, 2편 10장면 33초).

## 인물·배경 추가

- 인물: `game.js`의 `C`에 코드 하나(대문자 또는 소문자 짧은 이름). 속성: `hair`(long, short, spiky, prince, priest, idol, bowl, king, hood, mage, ronin, updo), `hc`, `oc`, `ac`, `eye`, `acc`(fan, katana, kumadori, tenugui, kanzashi, foxears, tengu, kappa, oni, specs, snow, scar, flower, crown, glasses, horns, beard, apron…), `big` 0~2, `kimono` 1, `inner`, `pat`, `skin`. 동물: `cat`(+`calico`), `tanuki`, `fox`, `slime`.
- 배경: `art.js`의 `BG`(또는 아래쪽 `Object.assign(BG, {…})`)에 함수 하나 `이름(W, H) { return SVG 문자열 }`. 이 편이 쓰는 배경: museum, edost, bridge, chaya, tatami, kabuki, dojo, kura, shrine, hanabi, fire (+ 원래 배경 night 등).
- 반응 말풍선: `i18n.js`의 `REACT`에 `키: [일본어, 한국어, 표정]`.

## APK

- 안드로이드 SDK·Gradle 없이 만든다: javac(안드로이드 4.1 android.jar) → dx → 직접 만든 AndroidManifest/resources.arsc(`axml.py`) → zip → apksig(v2 서명).
- 앱은 WebView 하나로 `assets/index.html`을 연다. 앱 밖 주소는 막는다. 권한 없음(인터넷·마이크 없음). 일본어 읽어 주기는 안드로이드 TTS(기기에 일본어 음성이 있을 때만), 뒤로 가기 = 오프닝/창 닫기 → 처음 화면 → 종료.
- 새 버전: `game.json`의 `versionCode`를 올리고 같은 키(`../keys/`)로 빌드. 키가 없으면 build.sh가 새로 만들지만, 그러면 이미 설치된 앱 위에 업데이트할 수 없다.
- Google Play에 올리려면 targetSdk·AAB 요구 사항을 따로 맞춰야 한다(지금은 직접 설치용 APK).

## 열린 TODO

- 일본어 원어민 검수(문장은 Claude가 썼다). 특히 에도 시대 말투(かたじけない 등은 피하고 현대 표준어 위주로 썼음), 경어 표현.
- 실제 안드로이드 기기·iPhone 사파리에서 확인(지금까지 헤드리스 크롬에서만 검사).
- 1·2편 공통 엔진을 `engine/`으로 분리하고, 게임 폴더는 내용만 갖게 정리. 3~10편도 같은 엔진이면 한 번에 고칠 수 있다.
- 오프닝에 효과음·배경음(지금은 무음 + TTS). 음원은 저작권 문제가 없는 것으로.
- 원하면 PWA(오프라인 웹앱)와 GitHub Pages 배포. 1편 이전작 `japanese-for-korean` 저장소 구조를 참고.
- `tests/lib.mjs`를 일반 `npx playwright` 환경에서 바로 돌게 단순화.

## 마루코짱 (오프닝 안내 요정, 2026-12-29 추가)

오프닝에 작은 요정 **마루코짱**이 나와 세계와 노는 법(뜻 맞히기 → 대답 고르기 → 결말 50개)을 한국어 말풍선으로 알려 준다. 시리즈 공통 캐릭터이고 원본은 `/mnt/project-files/maruko/maruko.js`(설명은 같은 폴더 `README.md`). 이 편에는 `source/src/js/maruko.js`로 같은 파일을 복사해 두었다.

- **넣은 곳:** `build/build.js`가 `maruko.js`를 `<script>` 목록 맨 앞에 넣는다(`const MKJS = …; const js = [MKJS, srcJs[0], …]`). `files` 배열 가운데에 끼우면 번호로 고르는 목록이 밀려 app.js가 빠지니 주의.
- **그리는 곳:** `src/js/app.js`의 `opening()`: 장면 HTML 뒤에 `+ MARUKO.html(sc, { ja, sub })`, 읽어 주기는 `sc.mkJp`.
- **장면 데이터:** `src/story/opening.json`에 마루코짱 장면 3개(세계 도착 직후 1개, 제목 장면 앞 2개). 칸: `mk`(표정 h·n·w·o), `mkSay`(한국어 말풍선), `mkJp`(첫 장면만 `やっほー！マルコだよ。`). 이 장면들에는 엔진 자막(`jp/ko/cap/nar`)을 비워 둔다. 길이 칸은 `ms`.
- **오프닝 길이:** 마루코짱 포함 45.0초(45초 안으로 맞추려고 기존 장면 길이를 조금 줄였을 수 있음). `validate.mjs`가 마루코짱 장면 수·말풍선 글·일본어 읽는 법·45초 초과를 검사한다.
- **버전:** 마루코짱을 넣은 빌드부터 `game.json`의 `versionCode` 2 / `versionName` 1.1. 같은 패키지·같은 키라 기존 설치 위에 업데이트된다.
- 마루코짱은 Min이 보낸 사진을 참고한 만화 캐릭터다. 사진 파일과 사진 속 이름표 글자는 소스·빌드에 넣지 않는다.

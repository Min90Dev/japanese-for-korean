# HANDOVER: 썸통 일본어 시리즈 3 "말은 몰라도 추리는 통해!"

Claude Code 프로젝트로 옮겨서 이어 작업하기 위한 인계 문서입니다. 이 파일만 읽어도 빌드·검사·수정을 할 수 있게 썼습니다.

## 한눈에

- 장르: 갈림길 만화 게임 + 일본어 학습 (한국어 화면, 일본어 대사, 한자 후리가나)
- 내용: 한국인 교환 대학원생(24)이 일본 호시미 대학의 미스터리 연구회에 들어가, 일본어로 단서를 읽고 사람들에게 묻고 사건을 푸는 캠퍼스 미스터리 + 로맨스 코미디.
- 분량: 본편 164쪽(공통 36 + 루트 4개 × 32) + 결말 50개(루트 4 × 11 + 특별 6). 한 판 평균 59쪽.
- 결과물: `dist/suiri.html`(한 파일, 오프라인), `dist/suiri.apk`(패키지 `net.ssumtong.ja.suiri`, 권한 없음, Android 7+)
- 상태: 헤드리스 크롬 검사만 통과. 실제 기기 미시험. 일본어 원어민 검수 전.

## 폴더 구조

```
03-suiri/
  dist/            결과물 (APK, HTML)
  source/          다시 만드는 데 필요한 전부 (공유해도 되는 사본: 서명 키 없음)
    README.md
    build/
      build.js     src를 HTML 한 파일로 묶음 (글꼴을 쓰인 글자만 잘라 base64로 넣음)
      parse.js     이야기 글(DSL) → 데이터. 맨 위에 문법 설명
      fontsrc/     Noto Sans JP 조각들 (@fontsource, SIL OFL)
      apk/         APK 빌드: build.sh, app.json(패키지·앱 이름·키 별칭·버전), axml.py(바이너리 매니페스트),
                   Sign.java(apksig 서명/검증), src/…/Main.java(WebView + TTS 다리), res/mipmap/ic_launcher.png
    src/
      index.html   화면 뼈대 + 공통 CSS (<!--HEAD--> <!--SCRIPTS--> /*FONT*/ /*THEME*/ <!--TITLE--> 자리표시)
      theme.css    이 편의 색 (남색 + 호박색)
      js/i18n.js   화면 문구, 반응 말풍선(REACT)
      js/conf.js   이 편의 설정: 인물 표, 루트 글자, 플래그, 결말 규칙, 문턱값, 오프닝 장면, 아이콘 장면
      js/art.js    SVG 그림 도구 (시리즈 공통 라이브러리: 머리·장식·배경)
      js/book.js   쪽·장·결말 잇기 + 결말 고르기 (공통 엔진)
      js/opening.js 오프닝 애니메이션 (공통 엔진)
      js/app.js    화면·저장·퀴즈·대답·도전 쪽 (공통 엔진)
      story/       order.json + c1.txt(1·2장) c3.txt(3·4장) routeS/T/Y/K.txt endings.txt
    tests/
      validate.mjs 구조 검사 + 무작위 플레이 (Node만 있으면 됨)
      quick.mjs 화면 몇 장 / full.mjs 버튼을 눌러 6판 + 오프닝 / opening.mjs 오프닝만 / icon.mjs 아이콘 / lib.mjs 공통
  keys/            서명 키 (key.p12 + KEY_PASS.txt). 절대 공개하지 말 것. git에 넣지 말 것.
  test-shots/      테스트 스크린샷 (지워도 됨)
  HISTORY.md       개발 기록
  HANDOVER.md      이 문서
```

## 준비물

- Node 18+ (빌드·검사), python3 + `pip install fonttools brotli` (글꼴 자르기, `pyftsubset`)
- APK: JDK 17+ 와 Maven Central의 jar 3개를 한 폴더(기본 `/home/user/tools`, 환경변수 `TOOLS`로 바꿈)에:
  `com.google.android:android:4.1.1.4` → android.jar, `com.jakewharton.android.repackaged:dalvik-dx:16.0.1` → dx.jar, `com.android.tools.build:apksig:2.3.0` → apksig.jar
- 화면 테스트(quick/full/icon): playwright + 크롬 실행 파일. 지금은 `@sparticuz/chromium`을 씀. 경로는 환경변수 `CHROMIUM_JS`, `PLAYWRIGHT`, `KR_FONT`(테스트 화면용 한국어 woff2, 앱에는 안 들어감)로 바꿀 수 있음. 로컬 크롬을 쓰려면 `tests/lib.mjs`의 launch 부분만 고치면 된다.

## 명령 (source/ 에서)

```
node build/parse.js                       # 장·쪽·결말 개수만 빠르게
node tests/validate.mjs                   # 구조 검사 ("no issues"가 나와야 함)
node tests/validate.mjs 30000 --hi        # + 무작위 3만 판: 결말 50/50 도달, 루트별 호감 분포(문턱값 정할 때)
node build/build.js ../dist/suiri.html
bash build/apk/build.sh                   # APK 서명·검증 + dist HTML 갱신 (KEYS 기본 ../keys)
node tests/icon.mjs suiri.html             # 아이콘을 다시 그릴 때 (conf.js icon)
node tests/quick.mjs suiri.html
node tests/opening.mjs suiri.html          # 오프닝만 (장면별 화면 찍기)
node tests/full.mjs suiri.html [S,T,…]     # 한 판 약 90초
```

## 이야기 글 문법 (src/story/*.txt)

한 줄에 하나. 자세한 건 `build/parse.js` 맨 위.

```
== 키 | 5장·이름 | 장 제목            장 시작 (공통: c1~c4, 루트: X5 X6 X7A X7B X8, X = 루트 글자)
=== 무리 이름                          결말 무리 시작 (endings.txt)
@쪽ID bg=배경 cast=A:o,B:n [n=다음쪽]  새 쪽 (cast는 쉼표 또는 공백)
n 나레이션 {opt}                      한국어 설명 칸
me:o 생각                              주인공(한국어). "日本語|뜻"으로 쓰면 주인공이 일본어로 말함
*A:c 日本語[にほんご]|뜻               인물 대사. 앞의 * = 뜻 맞추기 문제 칸 (쪽마다 정확히 1개, 반드시 인물의 일본어 대사)
x ピカッ|번쩍                          효과음
? 오답1 | 오답2                        뜻 맞추기 오답 2개
w 漢字[かんじ]=뜻 / かな=뜻             오늘의 단어 (단어장에 쌓임)
r 대답 [> 일본어로 하는 말] | 효과 | 반응(인물:키) | 갈 쪽     대답 2~3개 (갈 쪽: 쪽ID, ROUTE, END)
!s 正解[せいかい]=뜻 | 오답 / 오답 / 오답 [| 설명]        도전 쪽 (실패하면 쪽ID+f 쪽으로)
t 결말 제목 / h 결말 힌트(특별 결말만)
칸 끝 {bg=…;cast=A:o,B:h;wide;close}   그 칸만 배경·인물 바꾸기
```

- 표정: n 보통, h 웃음, o 놀람, a 화남, s 슬픔, c 쿨/시큰둥, b 부끄럼, cry 울음 (+ i18n.js REACT 키 이름도 됨)
- 효과: `S2`처럼 인물 글자+숫자(호감), 플래그 `cafe1`, `br:A|B`(6장 끝 갈림길), `fin:k|l|r`(8장 끝 고백: 일본어/한국어/숨김), `route:X|auto`(4장 끝), `mg`(반응 얼굴을 '변신' 모습으로)
- 이름 자리 `{N}`, 조사 `{N은} {N이} {N을} {N과} {N아} {N이에요} {N이랑}` (받침에 맞춰 바뀜)
- 일본어의 한자는 반드시 `漢字[よみ]` (검사가 잡아냄). 일본어 쪽에 한글을 쓰면 안 됨: 한국어 발음은 가타카나로 (`ナド、チョアヘヨ`).
- 검사 규칙(validate.mjs): 본편 쪽은 칸 4~6개, 문제 칸 1개, 오답 2개(서로 다름), 단어 1개 이상, 대답 2개 이상(도전 쪽은 대답 없이 !s, 오답 정확히 3개), 결말 쪽은 칸 3~6개 + 제목 + 힌트, 모든 인물 코드·배경 이름·반응 키가 있어야 하고, 모든 쪽에 도달할 수 있어야 함.

## 흐름

- 1~4장(공통, c1.txt·c3.txt) → 4장 마지막 쪽 대답의 `route:` → `ROUTE` → 루트 5장. `route:auto`면 호감이 가장 높은 인물.
- 루트: 5장 → 6장(마지막 쪽 대답에 `br:A`(함께)/`br:B`(혼자) + 갈 쪽 X7A_01/X7B_01) → 7A 또는 7B(마지막 쪽에 `n=X8_01`) → 8장(마지막 쪽 대답에 `fin:` + `END`).
- 장끼리는 자동으로 이어짐(앞 장 마지막 쪽 → 다음 장 첫 쪽). 예외: 루트 5장 앞, 8장 뒤.
- 도전 쪽 `@X_07` 다음에는 반드시 실패 쪽 `@X_07f`를 바로 둔다. 성공하면 실패 쪽을 건너뛰고 그다음 쪽으로 간다. 장마다 도전 쪽 1개(총 24개).
- 이 편의 루트: 소우: 사라진 원고(시계탑 서고, 선생님의 암호) · 다이고: 10년 전 사라진 상점가의 은방울 · 하루: 가짜 사진 의혹과 무지개 · 레이: 괴도 크로우의 정체, 별 트로피를 주인에게
- 공략 인물: S 시노노메 소우(26, 회장·박사과정) · T 다치바나 다이고(28, 형사·동아리 OB) · Y 유즈키 하루(24, 사진 담당) · K 쿠로사키 레이(27, 도서관 사서 = 괴도 크로우) / 조연: N 미케(고양이) · M 카페 마스터 · P 하야마 교수 · G 고토(각본가) · O 오카무라 할아버지 · E 에다 편집장 · F 후지사와 · Q 괴도 크로우(가면 모습) · W 학생
- 숨은 플래그: cafe(카페 단골) · neko(미케와 친함) · crow(괴도 크로우의 비밀에 가까움)

## 결말 규칙 (book.js + conf.js)

- 루트 결말 번호의 뜻은 시리즈 공통: 1 진 엔딩(A 갈림길·높은 호감·일본어 고백·뜻 맞추기 첫 시도 정답률 80%·도전 성공률 60% 이상), 2 높은 호감·일본어, 3 높은 호감·한국어, 4 높은 호감·숨김, 5~7 낮은 호감(일본어/한국어/숨김), 8~11 B 갈림길 변형. 표는 `book.js`의 `routeEnd`, 힌트 문구는 `conf.js`의 `hint`.
- 특별 결말: `conf.js`의 `specials`를 위에서부터 맞춰 보고 처음 맞는 것. 이 편: X1 동아리 전원 고백 · X2 서울행 비행기 · X3 미케 탐정 사무소 · X4 카페 모퉁이 2호점 · X5 괴도의 조수 · X6 전부 소설 원고였다
- 문턱값: `conf.js` `hi: { S: 53, T: 48, Y: 52, K: 42 }` (루트 인물 호감이 이 값 이상이면 '높은 호감'). 대답을 바꾸면 `node tests/validate.mjs 30000 --hi`로 중앙값(p50)을 보고 다시 맞추고, 50/50 도달을 확인할 것.
- 주의: 루트 글자로 `X`는 쓰지 않는다 (특별 결말 ID E_X1~E_X6과 겹침).

## 쪽·결말 더하는 법

1. 해당 장 파일에 `@새ID` 쪽을 위 규칙대로 쓴다. 장 안에서의 순서 = 읽는 순서.
2. 갈림길을 만들려면 대답의 4번째 칸에 갈 쪽 ID를 쓴다. 갈라진 길이 다시 합쳐지게 마지막 쪽에 `n=합칠ID`.
3. 새 장이면 `== 키 | 몇 장 | 제목` 줄을 넣고, 새 파일이면 `order.json`에 순서대로 넣는다.
4. 결말을 더하려면 endings.txt에 `@E_…` 쪽을 쓰고, 고르는 규칙은 `conf.js specials`(특별) 또는 `book.js routeEnd`(루트)에 연결한다. 연결하지 않은 결말은 무작위 플레이에서 MISSING으로 나온다.
5. `node tests/validate.mjs 30000` → `no issues` + `endings reached 50 / 50`(개수는 바뀐 대로) 확인 → 빌드.
6. **쪽 ID는 바꾸지 말 것.** 저장된 이어하기(`ssumtong-ja.suiri.v1`)와 챕터 선택 스냅숏이 쪽 ID로 저장된다. 지울 쪽은 남겨 두고 연결만 끊는 편이 안전하다.

## 오프닝

- `conf.js`의 `opening` 배열(장면 9개, 약 30초) + `openingTitle`(마지막 제목 카드 배경). 장면 필드: `bg, cast, mode('close'면 한 명 크게), fx('zoom'|'panL'|'panR'|'shake'|'flash'), nar(나레이션), who(말하는 인물 코드), jp, ko(자막), t(밀리초)`.
- 첫 실행 때 자동 재생(`meta.op`가 없을 때), 화면을 누르면 다음 장면, 건너뛰기 버튼, 마지막 '시작하기' 버튼. 처음 화면의 "🎬 오프닝 보기"와 설정 창에서 다시 보기. 안드로이드 뒤로 가기도 오프닝을 닫는다. 일본어 대사는 기기에 일본어 음성이 있으면 조용히 읽어 줌(없어도 알림 없음).
- 영상 파일이 아니라 `opening.js`가 `ART.panel` 그림에 CSS 애니메이션(확대·이동·흔들림·번쩍임)과 자막을 얹는 방식이라 용량이 거의 늘지 않고 오프라인에서 돈다.

## 저장 데이터 (localStorage)

- `ssumtong-ja.suiri.v1`: 지금 플레이(쪽, 호감, 플래그, 정답 수, 고른 대답…)
- `ssumtong-ja.suiri.meta.v1`: 본 결말, 단어장, 장 시작 스냅숏, 설정(글자 크기·읽기 속도·후리가나), 오프닝 본 여부(`op`)
- 편마다 키가 달라서 같은 브라우저에서 여러 편을 해도 섞이지 않는다.

## 그림 (art.js + conf.js chars)

- 인물: `conf.js chars`에 `{ hair, hc(머리색), oc(옷색), ac(포인트색), eye, acc(장식), big(체격 0~2), name }`. 사람이 아닌 것은 `cat:1`, `fox:1`, `slime:1`, `orb:1`(AI 구슬), `robot:1`.
- 머리: long priest idol spiky prince short bowl king hood pony bob messy / 장식: crown armor glasses horns tiara apron beard hunting loupe badge camera mask feather mustache helmet captain goggles stetho visor headset patch 등 (`art.js` acc()).
- 배경: `art.js BG`. 이 시리즈에서 더한 것: campus clubroom cafe lecture lodge crime rooftop station clock cryo corridor bridge space engine greenhouse medbay airlock galley earth alarm cargo. 새 배경·장식은 art.js에 더하면 다른 편에서도 쓸 수 있다.
- `me`는 주인공, `mg`는 '변신' 모습(이 편: 탐정 코트 + 돋보기). 대답 효과 `mg` 뒤부터 반응 얼굴이 mg로 바뀐다.

## APK

- `build/apk/app.json`: pkg `net.ssumtong.ja.suiri`, 앱 이름, 키 별칭 `suiri`, versionCode 1. **업데이트 APK를 낼 때 versionCode를 올리고 같은 키로 서명**해야 기기에서 덮어쓰기 설치가 된다.
- `Main.java`(패키지 폴더가 pkg와 같아야 함): WebView로 `assets/index.html`을 가상 주소 `https://appassets.androidplatform.net/`에서 열고, 그 밖의 주소는 막는다. 다리 `Android.ttsState()/speak()/exit()`. 권한 없음(매니페스트에 uses-permission 없음, TTS 엔진 조회용 queries만).
- 서명: apksig v2. 키는 `03-suiri/keys/`(source 밖). 키를 잃으면 같은 앱으로 업데이트할 수 없으니 따로 백업할 것.

## 시리즈 공통화 메모 (다른 편과 엔진 맞추기)

- 3편·4편은 같은 엔진 파일을 쓴다: `book.js app.js opening.js art.js index.html build/*.js parse.js build/apk/(build.sh axml.py Sign.java) tests/*.mjs`. 편마다 다른 것은 `conf.js i18n.js theme.css story/ app.json Main.java(패키지 이름) res/mipmap/ic_launcher.png`뿐.
- "마법은 통해"(romance-comic-3-ja)에서 바꾼 점: 루트 글자·플래그·인물·결말 규칙을 conf.js로 뺌(코드에 A/K/R/Z, food/momo/demon 하드코딩 제거), 특별 결말을 선언형 목록으로, 오프닝 추가, 테마 CSS 분리, 앱 정보 app.json으로, 서명 키를 source 밖으로, 테스트 경로를 상대 경로로, 작은 동물·로봇 크게 그리기.
- Claude Code 프로젝트로 합칠 때 권장: `engine/`(공통) + `games/NN-slug/`(conf, i18n, theme, story, app.json, icon) 구조로 나누고, build.js가 두 곳을 합치게 하면 10편을 한 번에 빌드·검사할 수 있다. 다른 스레드가 만든 편(1·2, 5~10편)은 엔진이 조금씩 다를 수 있으니 diff로 맞출 것.

## 알려진 문제 / TODO

- [ ] 실제 안드로이드 기기 설치·TTS·뒤로 가기 확인 (헤드리스 크롬에서만 검사)
- [ ] 일본어 원어민 검수 (문장은 Claude가 씀). 특히 남성 말투(だ/だろ/くそ), 명령형, 존댓말 섞임 정도
- [ ] 나레이션 칸은 인물을 3명까지만 그림 (`app.js panelArt`의 slice(0, 3)) → 4명 이상 장면(특별 결말 X1)은 일부만 보임
- [ ] 오프닝은 자동 진행 시간 고정(장면별 t). 글자 크기 설정과 연동하지 않음
- [ ] GitHub 공개·Pages는 아직 안 함 (Min이 요청할 때)
- [ ] (선택) 엔진을 시리즈 공통 폴더로 분리, 10편 일괄 빌드 스크립트

## 마루코짱 (오프닝 안내 요정, 2026-12-29 추가)

오프닝에 작은 요정 **마루코짱**이 나와 세계와 노는 법(뜻 맞히기 → 대답 고르기 → 결말 50개)을 한국어 말풍선으로 알려 준다. 시리즈 공통 캐릭터이고 원본은 `/mnt/project-files/maruko/maruko.js`(설명은 같은 폴더 `README.md`). 이 편에는 `source/src/js/maruko.js`로 같은 파일을 복사해 두었다.

- **넣은 곳:** `build/build.js`가 `maruko.js`를 `<script>` 목록 맨 앞에 넣는다(`const MKJS = …; const js = [MKJS, srcJs[0], …]`). `files` 배열 가운데에 끼우면 번호로 고르는 목록이 밀려 app.js가 빠지니 주의.
- **그리는 곳:** `src/js/opening.js`의 `show()`: `opStage`에 `+ window.MARUKO.html(sc, { ja: o.ja, sub })`, 읽어 주기 `o.tts(MARUKO.speak(sc.mkJp))`.
- **장면 데이터:** `src/js/conf.js`의 `CONF.opening`에 마루코짱 장면 3개(세계 도착 직후 1개, 제목 장면 앞 2개). 칸: `mk`(표정 h·n·w·o), `mkSay`(한국어 말풍선), `mkJp`(첫 장면만 `やっほー！マルコだよ。`). 이 장면들에는 엔진 자막(`jp/ko/cap/nar`)을 비워 둔다. 길이 칸은 `t`.
- **오프닝 길이:** 마루코짱 포함 42.4초(45초 안으로 맞추려고 기존 장면 길이를 조금 줄였을 수 있음). `validate.mjs`가 마루코짱 장면 수·말풍선 글·일본어 읽는 법·45초 초과를 검사한다.
- **버전:** 마루코짱을 넣은 빌드부터 `build/apk/app.json`의 `versionCode` 2 / `versionName` 1.1. 같은 패키지·같은 키라 기존 설치 위에 업데이트된다.
- 마루코짱은 Min이 보낸 사진을 참고한 만화 캐릭터다. 사진 파일과 사진 속 이름표 글자는 소스·빌드에 넣지 않는다.

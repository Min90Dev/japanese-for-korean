# 인계 문서 (Claude Code 프로젝트용): 썸통 일본어 시리즈 10 「다음 역, 일본어로 갑니다!」

한국어 화면 + 일본어 대사로 된 갈림길 만화 학습 게임. 오프라인 HTML 한 파일과, 그 HTML을 WebView로 여는 안드로이드 APK로 나간다. 빌드 도구는 node, python3, java(JDK 17 이상)뿐이고 안드로이드 SDK·Gradle은 쓰지 않는다.

## 폴더
```
10-railway/
  dist/tetsutabi.html      브라우저에서 바로 열리는 게임 한 파일 (빌드 결과)
  dist/tetsutabi.apk       안드로이드 앱 (패키지 net.ssumtong.ja.railway, 앱 이름 "다음 역 일본어로", Android 7 이상, 권한 없음)
  source/                  다시 빌드하는 데 필요한 모든 것 (공유해도 되는 부분)
    src/index.html         화면 틀과 CSS (<!--HEAD--> <!--SCRIPTS--> <!--TITLE--> /*FONT*/ 자리에 빌드가 채움)
    src/js/game.js         ★ 이 게임의 설정: UI 문구, REACT 반응, CAST 인물, CONFIG, OPENING
    src/js/art.js          SVG 그림 (인물 상반신, 고양이, 차표 정령, 배경). 시리즈 공용
    src/js/book.js         쪽 잇기, 주문 쪽 성공/실패 연결, 결말 고르기 규칙. 시리즈 공용
    src/js/app.js          화면 엔진 (읽기, 퀴즈, 대답, 주문, 저장, 앨범, 단어장, 설정, 오프닝). 시리즈 공용
    src/story/*.txt        ★ 이야기 글 (order.json 순서대로 읽음)
    build/parse.js         이야기 글 문법 해석기 (맨 위에 문법 설명)
    build/build.js         HTML 한 파일로 묶기 + 일본어 글꼴 잘라 넣기
    build/fontsrc/         Noto Sans JP 조각 (SIL OFL 1.1, LICENSE 포함)
    build/apk/             APK 만들기 (build.sh, axml.py, Sign.java, Main.java, 아이콘)
    tests/                 validate.mjs(구조+시뮬레이션), full.mjs(헤드리스 플레이), quick.mjs, lib.mjs
  keys/                    ★ 서명 키 (key.p12 + KEY_PASS.txt). 절대 공유·커밋 금지. source/ 밖에 둔다
  screens/                 대표 화면 스크린숏
  HISTORY.md / HANDOVER.md
```
9편과 10편의 엔진 파일(index.html, app.js, art.js, book.js, build.js, parse.js, tests, axml.py, Sign.java)은 똑같다. 두 편이 다른 곳은 `src/js/game.js`, `src/story/`, `build/apk/build.sh` 맨 위 다섯 줄, `build/apk/src/net/ssumtong/ja/<slug>/Main.java`, 아이콘뿐이다.

## 빌드와 검사
```
cd source
node tests/validate.mjs 30000          # 구조 검사 + 무작위 3만 판으로 결말 50개 도달 확인 (--hi: 호감 분포)
node build/build.js ../dist/tetsutabi.html
bash build/apk/build.sh                # ../dist/tetsutabi.apk 만들고 서명 검사까지
node tests/full.mjs tetsutabi.html     # 헤드리스 크롬으로 6판 플레이 + 오프닝 확인 (스크린숏은 /tmp/shots-10-railway/)
```
필요한 것:
- `pyftsubset`(pip `fonttools` + `brotli`): 글꼴 자르기.
- APK 도구 폴더(기본 `/home/user/tools`, `TOOLS=`로 바꿈): `android.jar`(com.google.android:android:4.1.1.4), `dx.jar`(com.jakewharton.android.repackaged:dalvik-dx:16.0.1), `apksig.jar`(com.android.tools.build:apksig:2.3.0). 모두 Maven Central.
- 서명 키 폴더(기본 `../keys`, `KEYS=`로 바꿈). 같은 키로 서명해야 이미 설치된 앱이 업데이트된다. 키를 잃으면 새 앱으로만 설치된다.
- 헤드리스 테스트: `/opt/node-tools/node_modules/playwright` + `/home/user/t/node_modules/@sparticuz/chromium`(lib.mjs 맨 위에서 경로 수정 가능), 한국어 글꼴 `KRFONT=`(npm `@fontsource/noto-sans-kr`의 `noto-sans-kr-korean-400-normal.woff`). 게임 자체에는 한국어 글꼴을 넣지 않는다(기기 글꼴 사용).
- 새 버전 APK는 `build/apk/build.sh`의 `APP_VCODE`를 올린다.

## 이야기 글 문법 (src/story/*.txt, 자세한 건 build/parse.js 맨 위)
```
== c1 | 1장 | 장 제목                 장 시작 (키 | 번호 | 제목)
=== 무리 이름                          결말 무리 시작 (endings.txt)
@c1_02 bg=beach cast=M:o me:o [n=다음쪽]   새 쪽. bg=배경(art.js BG), cast=인물코드:표정
n 나레이션 {N}                        한국어. {N} 주인공 이름, {N은} {N이} {N을} 등 조사 자동
me:o (생각)                             주인공 한국어. 'jp|뜻'이면 일본어로 말함
*M:o だいじょうぶ？|괜찮아?            인물 대사 일본어|뜻. 앞의 * = 이 쪽의 뜻 맞추기 문제 (쪽마다 하나, 주인공 줄에는 두지 말 것: 뜻이 보여 버림)
x ザバーン|철썩!  {cast=me:o}           효과음. 줄 끝 {bg=..;cast=..;close;wide}로 그 칸 그림만 바꿈
? 오답1 | 오답2                        뜻 맞추기 오답 2개
w 島[しま]=섬 / 猫[ねこ]=고양이         오늘의 단어 (단어장에 모임)
r 한국어 대답 [> 일본어로 하는 말] | 효과 | 반응(인물:키) | 갈 쪽     대답 (2~5개)
!s こんにちは=안녕하세요 | 오답1 / 오답2 / 오답3 | 설명   주문(이 편의 장치) 쪽. 대답 r 대신. 실패 쪽은 반드시 '쪽ID+f'
t 결말 제목 / h 결말 힌트(특별 결말만)
```
- 일본어 한자는 반드시 `漢字[かな]`처럼 읽는 법을 단다(검사가 막는다). 표정: n o h a s b c cry (또는 REACT 키).
- 효과(대답의 셋째 칸): `A2`(호감), `bento1` 등 플래그, `br:A|B`(6장 갈림길), `fin:k|l|r`(8장 고백), `route:A|K|R|Z|auto`(4장 끝), `mg`(주인공 두 번째 옷).
- 갈 쪽: 쪽 ID, `ROUTE`(루트 시작), `END`(결말 고르기). 비우면 다음 쪽.
- 쪽 잇기 규칙(book.js): 장 안에서는 다음 쪽, 장 끝은 다음 장 첫 쪽. 단 루트 5장(`A5` 등)으로는 넘어가지 않고, 8장 끝에서도 넘어가지 않는다. 7장A/7장B 마지막 쪽은 `n=A8_01`처럼 직접 잇는다. 주문 쪽 `X`는 성공하면 `Xf` 다음 쪽으로, 실패하면 `Xf`로.
- 반응 키(r의 넷째 칸 `M:happy`)는 game.js `REACT`에 있어야 한다.

## 쪽·결말 늘리는 법
- 쪽 추가: 해당 장에 `@ID` 블록을 넣는다. 4~6칸, 문제(*) 하나, 오답 2개, 단어, 대답 2개 이상. `node tests/validate.mjs`가 빠진 것을 알려 준다.
- 주문 쪽 추가: `!s` 쪽 바로 뒤에 `ID+f` 실패 쪽을 두고, 실패 쪽에는 r 대답을 둔다. 오답 3개.
- 새 인물: game.js `CAST`에 코드 추가(사람: hair/hc/oc/ac/eye/acc/big, 고양이: `cat:{cc,pc,sc,ec,bell,big,small,wise}`, 차표 정령: `kip:1`). 새 머리/장식/배경은 art.js의 hairBack/hairFront/acc/BG에.
- 결말 추가: endings.txt의 무리에 `@E_...` 쪽(3~6칸, `t` 제목). 그다음 book.js `resolve()` 또는 `routeEnd` 표에 그 결말로 가는 조건을 넣고, 힌트가 필요하면 `h`. 시뮬레이션으로 도달 확인.
- 결말 고르기(book.js `resolve`): 3% 꿈(X6) → 높은 호감+다른 셋 모두 hiCommon 이상(X1) → 낮은 호감에서 플래그 조건(X5, X3, X4) → 낮은 호감+마음 숨김+이해도/주문 낮음(X2) → 진 엔딩(1: 높은 호감, 일본어 고백, 이해도 80%·주문 60% 이상, 함께 가는 갈림길) → 나머지는 `routeEnd[갈림길,고백,호감]` 표. 높은 호감 문턱은 game.js `CONFIG.hi`.
- 문구·색: game.js `UI`(화면 글자), `CONFIG.css`(색 테마), `CONFIG.heartColor`, `CONFIG.hero`(처음 화면 그림).

## 오프닝
- 데이터: game.js `window.OPENING` 배열. 장면마다 `{ bg, cast:[[코드,표정]], cap(설명), jp(일본어, 읽는 법 포함), ko(뜻), who(말하는 인물 코드), fx('pan'|'zoom'|'shake'), dur(ms), title(1이면 제목 장면) }`. 지금 8장면, 약 36초.
- 동작(app.js `opening/opNext/opEnd`): 처음 실행 때 `meta.opSeen`이 없으면 자동 재생 → 끝나거나 '건너뛰기'를 누르면 `meta.opSeen=1` 저장 후 처음 화면. 화면을 누르면 다음 장면. 🔊 버튼으로 일본어 읽어 주기 켜고 끄기. 처음 화면 '오프닝 보기'로 다시. 안드로이드 뒤로 가기도 건너뛰기.
- 영상 파일·내려받기 없음. 그림은 art.js `panel()`을 장면 칸 비율에 맞춰 그리고, CSS 애니메이션(opkb, oppan, opzoom, opshake)으로 움직인다.

## 저장
- localStorage 키 `ssumtong-ja.railway.v1`(진행 중인 판)과 `ssumtong-ja.railway.meta.v1`(엔딩 앨범, 단어장, 챕터 스냅숏, 설정, 오프닝 본 여부). 편마다 키가 달라 같은 브라우저에서도 섞이지 않는다.
- 이미 공개된 판의 저장 호환을 지키려면 쪽 ID를 바꾸지 말 것(챕터 스냅숏과 앨범이 ID로 저장된다).

## APK
- `build/apk/build.sh` 맨 위: `APP`, `APP_PKG`, `APP_LABEL`, `APP_VCODE/APP_VNAME`, `KEYS`.
- Main.java: WebView가 `https://appassets.androidplatform.net/index.html` 주소로 assets/index.html만 열고 그 밖의 주소는 막는다. JS 다리 `Android.ttsState()/speak()/exit()`. 권한 없음.
- axml.py가 바이너리 매니페스트와 resources.arsc(아이콘 하나)를 aapt 없이 만든다. android.jar 4.1에는 `@JavascriptInterface`가 없어서 `src/android/webkit/JavascriptInterface.java` 대역을 같이 컴파일한다(dex에는 넣지 않음).

## 남은 일 (TODO)
- 실제 안드로이드 기기(작은 폰·태블릿 가로)에서 설치·플레이·오프닝·TTS 확인.
- 일본어 원어민 검수(특히 반말/존댓말 섞임, 의성어, 실패 쪽 말장난이 자연스러운지).
- 결말 9번이 드물다: 7장B 쪽 호감 효과를 조금 올리면 고르게 된다.
- 9편·10편 엔진이 같으므로, Claude Code 프로젝트에서는 엔진을 시리즈 공용 폴더로 빼고 편마다 game.js + story + apk 설정만 두는 구조를 권한다(다른 편들도 엔진을 참고작에서 복사해 고쳤으니 차이를 먼저 비교할 것).
- GitHub 공개나 스토어 배포는 하지 않았다. 할 때는 keys/를 빼고 source/만 올린다.

## 마루코짱 (오프닝 안내 요정, 2026-12-29 추가)

오프닝에 작은 요정 **마루코짱**이 나와 세계와 노는 법(뜻 맞히기 → 대답 고르기 → 결말 50개)을 한국어 말풍선으로 알려 준다. 시리즈 공통 캐릭터이고 원본은 `/mnt/project-files/maruko/maruko.js`(설명은 같은 폴더 `README.md`). 이 편에는 `source/src/js/maruko.js`로 같은 파일을 복사해 두었다.

- **넣은 곳:** `build/build.js`가 `maruko.js`를 `<script>` 목록 맨 앞에 넣는다(`const MKJS = …; const js = [MKJS, srcJs[0], …]`). `files` 배열 가운데에 끼우면 번호로 고르는 목록이 밀려 app.js가 빠지니 주의.
- **그리는 곳:** `src/js/app.js`의 `opNext()`: 장면 층에 `inner += MARUKO.html(sc, { ja, sub })`, 읽어 주기 `sc.mkJp`(소리 켬일 때). 그림이 세로 화면 위쪽 56%만 쓰므로 마루코짱 장면에 `mkLow: 1`(말풍선을 아래 자막 자리에).
- **장면 데이터:** `src/js/game.js`의 `window.OPENING`에 마루코짱 장면 3개(세계 도착 직후 1개, 제목 장면 앞 2개). 칸: `mk`(표정 h·n·w·o), `mkSay`(한국어 말풍선), `mkJp`(첫 장면만 `やっほー！マルコだよ。`). 이 장면들에는 엔진 자막(`jp/ko/cap/nar`)을 비워 둔다. 길이 칸은 `dur`.
- **오프닝 길이:** 마루코짱 포함 45.0초(45초 안으로 맞추려고 기존 장면 길이를 조금 줄였을 수 있음). `validate.mjs`가 마루코짱 장면 수·말풍선 글·일본어 읽는 법·45초 초과를 검사한다.
- **버전:** 마루코짱을 넣은 빌드부터 `build/apk/build.sh`의 `APP_VCODE=2 APP_VNAME=1.1`. 같은 패키지·같은 키라 기존 설치 위에 업데이트된다.
- 마루코짱은 Min이 보낸 사진을 참고한 만화 캐릭터다. 사진 파일과 사진 속 이름표 글자는 소스·빌드에 넣지 않는다.

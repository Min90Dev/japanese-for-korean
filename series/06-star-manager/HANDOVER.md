# 인계 메모 · 썸통 일본어 6 "말은 몰라도 진심은 통해!" (Claude Code 프로젝트용)

이 편: 파일 이름 `star-manager`, 패키지 `net.ssumtong.ja.manager`, 앱 이름 "진심은 통해", 저장 키 `ssumtong-ja6-manager`.
엔진 파일(`source/src/js/app.js`, `book.js`, `source/build/*.js`, `source/build/apk/*`, `source/tests/*`)은 5편(`../05-osaka-kitchen`)과 똑같습니다. 시리즈를 한 저장소로 합칠 때는 엔진을 한 벌만 두고 편마다 `src/js/i18n.js`, `src/js/art.js`의 인물표(C), `src/index.html` 색, `src/story/`, `build/name.json`만 다르게 두면 됩니다.

## 1. 폴더 구조
```
06-star-manager/
  dist/star-manager.apk, star-manager.html   ← 결과물 (빌드하면 덮어씀)
  keys/key.p12, KEY_PASS.txt                    ← 서명 키. 절대 커밋·공유 금지 (source/ 밖에 둠)
  source/                                       ← 저장소에 넣을 부분 (.gitignore 포함)
    src/index.html        화면 틀·CSS (/*FONT*/, <!--HEAD-->, <!--SCRIPTS--> 자리에 빌드가 끼워 넣음)
    src/js/i18n.js        화면 문구(UI), 반응 말풍선(REACT), 편 설정(THEME: 플래그·문턱·색·타이틀 그림·오프닝)
    src/js/art.js         SVG 그림: 인물표 C(머리 모양·색·장식), 배경 BG, panel()
    src/js/book.js        쪽 잇기, 루트 시작, 주문(콜) 성공/실패 연결, 결말 고르기 규칙(resolve)
    src/js/app.js         화면·진행·저장(localStorage)·읽어주기(TTS)·오프닝
    src/story/*.txt       이야기 글 (아래 문법), order.json = 읽는 순서
    build/parse.js        이야기 글 → 데이터 (맨 위에 문법 설명)
    build/build.js        HTML 한 파일로 묶기 + 쓰인 글자만 남긴 일본어 글꼴(Noto Sans JP, OFL) 넣기
    build/fontsrc/        Noto Sans JP 조각 + LICENSE
    build/name.json       파일 이름·패키지·앱 이름·버전·아이콘 설정
    build/icon.mjs        아이콘 PNG 만들기 (헤드리스 크롬)
    build/apk/            build.sh(APK), make-key.sh(새 키), axml.py(매니페스트·리소스), Sign.java(apksig 서명), tmpl/Main.java(WebView 앱), res/mipmap/ic_launcher.png
    tests/                validate.mjs(구조+시뮬레이션), full.mjs(버튼 눌러 끝까지), opening.mjs(오프닝), quick.mjs, lib.mjs(헤드리스 크롬 공통)
```

## 2. 필요한 도구
- Node 18+ (빌드·검사), Python 3 + `fonttools` + `brotli` (`pip install fonttools brotli`, 글꼴 줄이기)
- JDK 17+ (javac, java, keytool)
- `TOOLS` 폴더(기본 `/home/user/tools`)에 Maven Central에서 받은 3개: `android.jar` = com.google.android:android:4.1.1.4, `dx.jar` = com.jakewharton.android.repackaged:dalvik-dx:16.0.1, `apksig.jar` = com.android.tools.build:apksig:2.3.0. 안드로이드 SDK·Gradle은 필요 없음.
- 헤드리스 검사: Playwright(`/opt/node-tools/node_modules/playwright`) + `@sparticuz/chromium`(`SPARTICUZ` 환경 변수로 경로 지정 가능), 테스트 전용 한국어 글꼴(`KR_FONT`, 기본 `@fontsource/noto-sans-kr`의 korean-400 woff2). 경로는 `tests/lib.mjs`, `build/icon.mjs` 맨 위에서 바꾸면 됨.

## 3. 만들기·검사 (source/ 에서)
```
node tests/validate.mjs 30000          # 구조 검사 + 무작위 3만 판으로 결말 50개 도달 확인 (--hi: 호감 분포 출력)
node build/build.js ../dist/star-manager.html
bash build/apk/build.sh                # ../dist/star-manager.apk (서명·검증까지)
node tests/full.mjs                    # 헤드리스 크롬, 오프닝 건너뛰기 → 6번 끝까지 플레이, 스크린샷은 tests/shots/
node tests/opening.mjs                 # 오프닝 전체 재생 시간·장면 수
node build/icon.mjs                    # 아이콘 다시 만들기 (name.json 의 icon)
```
새 편을 만들 때 키가 없으면 `bash build/apk/make-key.sh`(→ `../keys/`). 이미 배포한 앱은 같은 키가 없으면 업데이트 설치가 안 됨.
업데이트 배포 때는 `build/name.json`의 `versionCode`를 올림.

## 4. 이야기 글 문법 (`build/parse.js` 맨 위와 같음)
```
# 주석
== 키 | 1장 | 장 제목                      장 시작 (키: c1 c2 c3 c4 / A5 A6 A7A A7B A8 … K R Z 같은 식)
=== 무리 이름                              결말 무리 시작 (endings.txt)
@쪽ID bg=배경 cast=A:o,K:n [n=다음쪽]       새 쪽. 배경은 art.js BG 이름, 인물은 C 코드:표정(n o h s a b c cry)
n 나레이션 (한국어)
me:o 생각 (한국어). 'jp|뜻' 이면 주인공이 일본어로 말함. mg = 정식 복장의 주인공
*A:c 日本語[にほんご]|뜻                    인물 대사. 맨 앞 * = 뜻 맞추기 문제 칸 (쪽마다 하나)
x プルルル|따르르  {cast=me:o,M:o}    효과음 칸, 끝의 {…}는 칸 옵션(bg=, cast=, wide, close)
? 오답1 | 오답2                            뜻 맞추기 오답 2개
w 電話[でんわ]=전화 / 予約[よやく]=예약                  오늘의 단어 (구분자는 ' / ')
r 한국어 대답 [> 일본어로 하는 말] | 효과 | 반응(인물:REACT키) | 갈 쪽(생략=다음 쪽, ROUTE, END)
!s 정답=뜻 | 오답1 / 오답2 / 오답3 | 안내문    매니저 미션(원작의 마법 주문, 이 편은 전화·경어). 실패하면 쪽ID+f 쪽, 성공하면 그 다음 쪽
t 결말 제목 / h 결말 힌트 (결말 쪽만. 루트 결말은 힌트 생략 가능 → book.js HINT 사용)
```
- 한자에는 반드시 `漢字[よみ]`. 일본어 칸에 한글이 들어가면 검사에서 걸림. **한국어 줄(n, me, r 앞부분)에는 `[よみ]`를 쓰지 말 것**(그대로 보임).
- 이름 자리 `{N}`, 조사 붙이기 `{N은}`/`{N이}`/`{N을}`/`{N과}`/`{N아}`/`{N이에요}`/`{N이랑}`.
- 효과 토큰: `A2`(하루키 호감+2) `K1` `R3` `Z-1`, 플래그 `koha1` `fan2` `rival1`(THEME.fl), `br:A`/`br:B`(6장 갈림길), `fin:k`/`fin:l`/`fin:r`(8장 고백: 일본어/한국어/숨김), `route:A|K|R|Z|auto`(4장 끝, 갈 쪽 ROUTE), `mg`(정식 복장 얼굴로).
- 쪽당 칸 4~6개(결말 3~6), 대답 2개 이상(콜 쪽은 대답 없음), 단어 1개 이상.
- 인물 코드: me/mg(주인공, mg = 헤드셋 낀 정식 매니저), A 하루키, K 다이고, R 시온, Z 레이지, Q 호시노 사장, T 메이크업 나나, G 구로이와 전무, O 오카모토 PD, V 블랙스타 직원, W 팬, tv 승무원, M 고양이 코하쿠(art.js cat 그림).

## 5. 쪽·결말 더하는 법
- **쪽 추가:** 해당 장에 `@새ID` 블록을 넣으면 앞뒤 쪽과 자동으로 이어짐. 장 마지막 쪽 다음은 다음 장 첫 쪽(단, 루트 첫 장·8장 뒤는 안 이어짐, 7A/7B 마지막 쪽은 `n=?8_01`로 직접 지정).
- **미션(주문) 쪽 추가:** `!s` 줄을 넣고 바로 뒤에 ID 끝에 f를 붙인 실패 쪽(예: `@A5_04` 다음 `@A5_04f`)을 만든다. 실패 쪽 다음 쪽이 성공했을 때 가는 쪽.
- **결말 추가:** `endings.txt`에 `@E_…` 쪽을 넣고 `book.js`의 `resolve`/`routeEnd`에 고르는 규칙을 더한다. 루트 결말 번호 의미(1 진 결말 … 11 B 갈림길·낮은 호감)는 `book.js` HINT 표 참고.
- 바꾼 뒤에는 꼭 `node tests/validate.mjs 30000`으로 결말 50개 도달과 `no issues` 확인. 호감 문턱은 `--hi` 출력의 중앙값 근처로 `THEME.hi`를 맞춤.
- **저장 호환:** 저장은 `localStorage`의 `THEME.key + '.v1'`(진행)과 `.meta.v1`(앨범·단어장·챕터 스냅샷·설정·오프닝 본 여부). 쪽 ID를 바꾸거나 지우면 이어하기·챕터 선택이 그 쪽을 못 찾음(처음 화면으로 돌아감). ID는 되도록 유지.

## 6. 편 설정(THEME, `src/js/i18n.js`)
`key`(저장 키), `fl`(특별 결말 플래그 3개: [0] 마스코트 → X3, [1] 생활·가게 → X4, [2] 라이벌 친절 → X5), `skill`(미션 이름, 힌트에 쓰임), `hi`/`hiCommon`(호감 문턱), `hc`(하트 색), `hero`(타이틀 그림), `opening`(오프닝 장면 배열: `{bg, cast, close, cap, jp, ko, sec, title}`).

## 7. 오프닝
- `app.js`의 `opening()`. 장면마다 배경(화면 비율 그대로) + 인물 층(아래 정사각, `bg='none'`) + 자막(위). 장면 길이 `sec`(기본 4.5초), 마지막 장면 `title:1`이면 제목이 크게 나옴.
- 첫 실행 자동(`meta.opSeen` 없을 때), 건너뛰기 버튼, 화면 탭 = 다음 장면, 처음 화면 '오프닝 다시 보기', 안드로이드 뒤로 = 건너뛰기. 영상 파일·외부 요청 없음.

## 8. 남은 일 (TODO)
- 일본어·경어 표현 원어민 검수 (특히 비즈니스 경어의 자연스러움).
- 실제 안드로이드 기기(특히 Android 7~9 WebView)에서 설치·오프닝 애니메이션·TTS 확인.
- 아이폰은 HTML을 PWA로 올리는 방식이 필요(이전 편처럼 GitHub Pages). 아직 하지 않음, Min이 요청하지 않음.
- 드문 결말(B 갈림길·높은 호감·한국어 고백 E_?9) 확률 조정 여부.
- 시리즈 통합 시: 엔진 한 벌 + 편별 테마 폴더 구조로 리팩터링, 공통 테스트를 편마다 돌리는 스크립트.
- 그룹·회사·방송은 모두 가상. 실존 그룹이나 방송명을 넣지 말 것.
- 오프닝 배경음·효과음은 없음(소리 파일 없이 오프라인 유지하려면 WebAudio로 짧게 만들 수 있음).

## 마루코짱 (오프닝 안내 요정, 2026-12-29 추가)

오프닝에 작은 요정 **마루코짱**이 나와 세계와 노는 법(뜻 맞히기 → 대답 고르기 → 결말 50개)을 한국어 말풍선으로 알려 준다. 시리즈 공통 캐릭터이고 원본은 `/mnt/project-files/maruko/maruko.js`(설명은 같은 폴더 `README.md`). 이 편에는 `source/src/js/maruko.js`로 같은 파일을 복사해 두었다.

- **넣은 곳:** `build/build.js`가 `maruko.js`를 `<script>` 목록 맨 앞에 넣는다(`const MKJS = …; const js = [MKJS, srcJs[0], …]`). `files` 배열 가운데에 끼우면 번호로 고르는 목록이 밀려 app.js가 빠지니 주의.
- **그리는 곳:** `src/js/app.js`의 `opening()`: `#opStage`에 `+ MARUKO.html(c, { ja, sub })`, 읽어 주기 `c.mkJp`.
- **장면 데이터:** `src/js/i18n.js`의 `THEME.opening`에 마루코짱 장면 3개(세계 도착 직후 1개, 제목 장면 앞 2개). 칸: `mk`(표정 h·n·w·o), `mkSay`(한국어 말풍선), `mkJp`(첫 장면만 `やっほー！マルコだよ。`). 이 장면들에는 엔진 자막(`jp/ko/cap/nar`)을 비워 둔다. 길이 칸은 `sec`(초).
- **오프닝 길이:** 마루코짱 포함 45.0초(45초 안으로 맞추려고 기존 장면 길이를 조금 줄였을 수 있음). `validate.mjs`가 마루코짱 장면 수·말풍선 글·일본어 읽는 법·45초 초과를 검사한다.
- **버전:** 마루코짱을 넣은 빌드부터 `build/name.json`의 `versionCode` 2 / `versionName` 1.1. 같은 패키지·같은 키라 기존 설치 위에 업데이트된다.
- 마루코짱은 Min이 보낸 사진을 참고한 만화 캐릭터다. 사진 파일과 사진 속 이름표 글자는 소스·빌드에 넣지 않는다.

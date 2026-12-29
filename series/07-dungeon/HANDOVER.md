# 코토바 퀘스트 인계 메모 (Claude Code 프로젝트로 옮길 때)

썸통 일본어 시리즈 7편. 일본어를 배우는 한국어 화면의 갈림길 만화 게임입니다. 한 HTML 파일로 오프라인 동작하고, 같은 파일을 감싼 안드로이드 APK(권한 없음)가 있습니다.

## 폴더

```
07-dungeon/
  dist/kotoquest.html        게임 한 파일 (브라우저에서 바로 열림, 진행은 localStorage)
  dist/kotoquest.apk         안드로이드 앱 (Android 7+, 패키지 net.ssumtong.ja.dungeon, 앱 이름 "코토바 퀘스트")
  keys/                   APK 서명 키 (key.p12 + KEY_PASS.txt). 절대 올리지 말 것. 같은 키로 서명해야 설치된 앱이 업데이트됨
  source/                 다시 만들기에 필요한 전부 (키 없음)
  HISTORY.md              개발 기록
  HANDOVER.md             이 파일
```

`source/` 안:

| 경로 | 내용 |
|---|---|
| `DESIGN.md` | 이 편의 설계: 줄거리, 인물 코드, 배경, 장별 쪽 계획, 결말 50개 표 |
| `WRITING.md` | 이야기 글 쓰는 규칙 (시리즈 공통) |
| `src/story/*.txt` | 이야기 글. `order.json` 순서로 읽음: common(공통 1~4장) → route×4 → endings |
| `src/js/config.js` | **게임별**: 화면 문구(UI), 반응 말풍선(REACT), 인물(CAST), 규칙(CFG: 루트 글자·호감 문턱·플래그·특별 결말), 오프닝 장면(OPENING) |
| `src/theme.css` | **게임별** 색 |
| `src/js/art.js` | 시리즈 공통: SVG 인물·배경 그리기 (인물 표는 config.js에서 받음) |
| `src/js/book.js` | 시리즈 공통: 쪽·장 잇기, 결말 고르기 |
| `src/js/opening.js` | 시리즈 공통: 첫 실행 오프닝 |
| `src/js/app.js` | 시리즈 공통: 화면·저장·뜻 맞추기·대답·도전 쪽(주문 !s / 전투 !b / 소원 !w) |
| `src/index.html` | 화면 틀과 공통 CSS |
| `build/parse.js` | 이야기 글 문법(맨 위 설명) → 데이터 |
| `build/build.js` | 한 HTML로 묶기 + 쓰인 글자만 남긴 Noto Sans JP 넣기 |
| `build/fontsrc/` | Noto Sans JP 조각 (SIL OFL 1.1, LICENSE 포함) |
| `build/apk/` | APK: `Main.java`(WebView + 일본어 TTS 다리), `axml.py`(매니페스트·리소스 직접 생성), `Sign.java`, `build.sh`, 아이콘 |
| `tests/validate.mjs` | 구조 검사 + 무작위 플레이 시뮬레이션 |
| `tests/full.mjs`, `tests/lib.mjs` | 헤드리스 크롬으로 실제 버튼을 눌러 오프닝·루트별 끝까지 플레이 |

`art.js` `book.js` `opening.js` `app.js` `index.html` `parse.js` `build.js` `validate.mjs` `full.mjs`는 7편·8편에서 **똑같은 파일**입니다. Claude Code 프로젝트로 합칠 때는 `engine/` 하나와 `games/<편>/{config.js, theme.css, story/, DESIGN.md, apk 설정}`로 나누는 것을 권합니다(아래 TODO).

## 필요한 도구

- Node 18 이상, Python 3 + `fonttools` + `brotli` (`python3 -m pip install fonttools brotli`)
- JDK 17 이상 (javac, java, keytool)
- APK 도구 jar 3개를 한 폴더에(기본 `/home/user/tools`, `TOOLS` 환경변수로 바꿈), 모두 Maven Central:
  `android.jar` = com.google.android:android:4.1.1.4, `dx.jar` = com.jakewharton.android.repackaged:dalvik-dx:16.0.1, `apksig.jar` = com.android.tools.build:apksig:2.3.0
- 헤드리스 검사(선택): npm `playwright`와 `@sparticuz/chromium`. 경로는 `PLAYWRIGHT_PKG`, `CHROMIUM_PKG`, 한국어 시험 글꼴은 `KR_FONT` 환경변수.

## 만들기와 검사 (source 폴더에서)

```
node tests/validate.mjs 30000 --hi          # 구조 검사 + 3만 판 시뮬레이션 (결말 50/50, 호감·플래그 분포)
node tests/validate.mjs --file routeX        # 파일 하나만 검사 (쓰는 중일 때)
node build/build.js ../dist/kotoquest.html
bash build/apk/build.sh                      # → ../dist/kotoquest.apk (키: ../keys, KEYS 환경변수로 바꿈)
node tests/full.mjs                          # 오프닝 + 루트별 실제 플레이 (스크린숏은 tests/shots/)
```

새 버전을 낼 때는 `build/apk/axml.py`의 `VERSION_CODE`를 올리고 같은 키로 서명합니다.

## 이야기 데이터 형식 (요약, 자세한 건 WRITING.md)

- 쪽: `@ID bg=배경 cast=코드:표정 …` 다음 줄들이 칸. `n` 나레이션, `me:`/`mg:` 주인공, `코드:표정 일본어|뜻`, `x` 효과음, `*` 뜻 맞추기 칸, `?` 오답 2개, `w` 단어, `r` 대답(`한국어 > 일본어 | 효과 | 반응 | 갈 쪽`).
- 장 키: 공통 `c1`~`c4`, 루트 `H/T/N/K +5`, `6`, `7A`, `7B`, `8`. 장 마지막 쪽은 다음 장 첫 쪽으로 자동 연결(루트 5장 첫 쪽·8장 뒤 제외). `c4_08`의 `ROUTE`, X6 마지막 쪽의 `br:A/B` + 갈 쪽, X7A/X7B 마지막 쪽의 `n=X8_01`, X8 마지막 쪽의 `fin:k/l/r` + `END`.
- 도전 쪽: 전투 `!b` 줄 2~3개(라운드). 라운드마다 상황 일본어 → 명령 일본어 4지선다. 절반 넘게 맞히면 승리(명령 성공 수가 길드 랭크 F→S와 결말 조건 "명령 성공률"에 들어감). 실패하면 `ID+f` 쪽, 성공하면 f 쪽 다음 쪽.
- 효과 토큰: 호감 `H T N K` + 숫자, 플래그 `food pochi guild` + 숫자, `br:A|B`, `fin:k|l|r`, `route:X|auto`, `mg`(각성 옷).
- 결말: `endings.txt`, `=== 무리 이름` 아래 `@E_X숫자`, `t` 제목, 특별 결말만 `h` 힌트. 루트 결말 번호 1~11의 뜻은 WRITING.md, 고르는 규칙은 `book.js`의 `routeEnd`와 `config.js`의 `special()`.

## 쪽·결말 더하는 법

1. `src/story/`의 해당 파일에 쪽을 넣습니다. 쪽 ID는 장 키 + 번호(중간에 넣을 때는 `c2_05b` 같은 새 ID도 됨, 파일 순서대로 이어짐).
2. 새 인물·배경이 필요하면 `config.js`의 `CAST`에 줄을 더하고(머리 모양·색·장식), 배경은 `art.js`의 `BG`에 함수를 더합니다(검사기가 모르는 코드·배경을 잡아냄).
3. `node tests/validate.mjs --file 파일`, 다음에 `node tests/validate.mjs 30000 --hi`. 호감 문턱(`CFG.hi`)은 각 루트 호감 중앙값(p50) 근처로, 특별 결말 플래그 문턱은 p90 근처로 맞춰 두었습니다. 쪽을 많이 바꾸면 다시 맞추세요.
4. 결말을 더할 때는 `endings.txt`에 쓰고 `book.js`의 `routeEnd` 또는 `config.js`의 `special()`에서 가는 길을 만듭니다. 시뮬레이션에서 `endings reached N / N`인지 확인.
5. 이미 나간 버전의 쪽 ID는 바꾸지 마세요: 저장된 진행(`localStorage` 키 `kotoquest.v1`, 앨범·단어장 `kotoquest.meta.v1`)과 챕터 선택 스냅숏이 쪽 ID를 씁니다.

## 오프닝

`config.js`의 `window.OPENING` 장면 배열(배경, 인물, 일본어 대사 `일본어|뜻`, 한국어 자막, 제목, 길이 ms, 움직임 zoom/panL/panR/shake/fade)을 고치면 됩니다. 처음 실행 때 한 번 자동으로 나오고(`meta.opSeen`), 처음 화면 "🎬 오프닝 보기"와 읽기 메뉴에서 다시 볼 수 있습니다. 동영상 파일 없이 SVG + CSS 애니메이션 + (기기에 일본어 음성이 있으면) 읽어 주기로 만듭니다. 장면 수를 바꾸면 `tests/full.mjs`가 알아서 따라갑니다.

## 남은 일 (TODO)

- 일본어 원어민 검수 (모든 문장은 Claude가 씀). 특히 HISTORY.md "확인할 표현".
- 실제 안드로이드 기기 시험 (지금까지 헤드리스 크롬만).
- 왕(우시오), 병사, 우메 할머니, 버섯 노인, 돌 수호자가 일반 마을 사람(W) 그림을 씀 → 전용 인물 코드 추가하면 좋음.
- 포치(P)는 "ピィ"만 말해서 반응 말풍선을 쓰지 않음.
- 전투 라운드에서 상황의 한국어 뜻을 바로 보여 줌(초급자용). 어렵게 하려면 app.js `battleCard`의 `.sit` 줄을 답한 뒤에만 보이게.
- 시리즈 엔진 합치기: 10편이 각자 엔진 사본을 갖고 있음. Claude Code 프로젝트에서는 `engine/`(art·book·opening·app·index·parse·build·tests)을 하나로 두고 편마다 `config.js`·`theme.css`·`story/`·APK 설정만 두는 구조로 옮기면 고치기가 한 번에 끝남. 7·8편 엔진은 이미 config 주도로 바꿔 두어 그대로 옮길 수 있음(다른 편 엔진과는 다를 수 있으니 비교 필요).
- 키 관리: `keys/`를 저장소 밖 안전한 곳(비밀 저장소)으로 옮기고 `KEYS` 환경변수로 지정.

## 마루코짱 (오프닝 안내 요정, 2026-12-29 추가)

오프닝에 작은 요정 **마루코짱**이 나와 세계와 노는 법(뜻 맞히기 → 대답 고르기 → 결말 50개)을 한국어 말풍선으로 알려 준다. 시리즈 공통 캐릭터이고 원본은 `/mnt/project-files/maruko/maruko.js`(설명은 같은 폴더 `README.md`). 이 편에는 `source/src/js/maruko.js`로 같은 파일을 복사해 두었다.

- **넣은 곳:** `build/build.js`가 `maruko.js`를 `<script>` 목록 맨 앞에 넣는다(`const MKJS = …; const js = [MKJS, srcJs[0], …]`). `files` 배열 가운데에 끼우면 번호로 고르는 목록이 밀려 app.js가 빠지니 주의.
- **그리는 곳:** `src/js/opening.js`의 `scene()`: `.op-stage`에 `+ window.MARUKO.html(s, { ja: H.ja, sub: H.sub })`, 읽어 주기 `s.mkJp`.
- **장면 데이터:** `src/js/config.js`의 `window.OPENING`에 마루코짱 장면 3개(세계 도착 직후 1개, 제목 장면 앞 2개). 칸: `mk`(표정 h·n·w·o), `mkSay`(한국어 말풍선), `mkJp`(첫 장면만 `やっほー！マルコだよ。`). 이 장면들에는 엔진 자막(`jp/ko/cap/nar`)을 비워 둔다. 길이 칸은 `ms`.
- **오프닝 길이:** 마루코짱 포함 41.2초(45초 안으로 맞추려고 기존 장면 길이를 조금 줄였을 수 있음). `validate.mjs`가 마루코짱 장면 수·말풍선 글·일본어 읽는 법·45초 초과를 검사한다.
- **버전:** 마루코짱을 넣은 빌드부터 `build/apk/axml.py`의 `VERSION_CODE, VERSION_NAME = 2, '1.1'`. 같은 패키지·같은 키라 기존 설치 위에 업데이트된다.
- 마루코짱은 Min이 보낸 사진을 참고한 만화 캐릭터다. 사진 파일과 사진 속 이름표 글자는 소스·빌드에 넣지 않는다.

# 썸통 일본어 시리즈 인계 (Claude Code 프로젝트로 옮길 때)

작성 2026-12-28. 대상: 이 시리즈를 Claude Code 저장소 하나로 옮겨 이어서 만들 사람(사람이든 Claude든).
편마다 자세한 인계는 각 폴더의 `HANDOVER.md`에 있고, 이 문서는 시리즈 전체를 묶는 내용만 다룹니다. 새 저장소 맨 위에 둘 작업 규칙은 `CLAUDE.md`입니다.

## 1. 지금 상태 요약

- 10편 모두 완성: HTML 한 파일 + APK(권한 없음, Android 7+), 본편 164~168쪽 + 결말 50개, 첫 실행 오프닝(41~45초, 안내 요정 마루코짱 포함).
- 10편의 이야기 글은 **모두 같은 문법**입니다. 7·8편의 `parse.js`가 나머지 8편 문법의 상위 집합이고, 인계 정리 때 1·2·3·4·5·6·9·10편의 이야기 글을 7편의 `parse.js`로 읽어 원래 `parse.js`와 **같은 데이터**가 나오는 것을 확인했습니다. 내용(이야기)은 그대로 옮길 수 있습니다.
- 엔진(화면·그림·결말 규칙·빌드·검사)은 **다섯 갈래**입니다. 다섯 작업이 동시에 원작 "마법은 통해"를 복사해서 각자 일반화했기 때문입니다. 두 편씩은 엔진 파일이 같습니다(5·6편은 그림 파일과 index.html 색만 다름).
- 공유 묶음(`ja-series-source.zip`)을 풀어 10편 모두 HTML을 다시 빌드하면 지금 dist HTML과 바이트까지 같습니다(인계 정리 때 확인, 마루코짱 빌드 뒤 묶음을 다시 만들고 다시 확인).
- 검사: 10편 모두 구조 검사 문제 없음, 무작위 시뮬레이션에서 결말 50/50 도달, 헤드리스 크롬 실제 플레이 통과, APK 서명(v2) 검증 통과. 실제 기기 시험과 일본어 원어민 검수는 아직입니다.
- 2026-12-29: 10편과 통합 앱 둘을 공개 저장소 `Min90Dev/japanese-for-korean`의 `series/`, `hub/`에 올림(원작 "마법은 통해"는 저장소 맨 위). 키는 넣지 않음.

## 2. 추천 저장소 구조 (모노레포)

```
ssumtong-ja/                    (저장소 이름은 예시)
  CLAUDE.md                     작업 규칙 (이 폴더의 CLAUDE.md)
  README.md                     시리즈 소개 + 10편 표
  engine/                       시리즈 공통, 한 벌만
    src/index.html              화면 틀 + 공통 CSS (편 색은 theme.css로)
    src/js/app.js art.js book.js opening.js
    build/parse.js build.js icon.mjs
    build/apk/build.sh axml.py Sign.java Main.java.tmpl  src/android/webkit/JavascriptInterface.java
    fonts/noto-sans-jp/         Noto Sans JP 조각 + OFL LICENSE (지금은 편마다 4.2MB씩 10벌)
    tests/validate.mjs full.mjs quick.mjs opening.mjs lib.mjs
  games/
    01-edo/
      game.json                 앱 정보: id, file, pkg, label, versionCode, versionName, storageKey, keyAlias
      config.js                 UI, REACT, CAST, CFG(루트 글자·문턱·플래그·특별 결말·힌트), OPENING
      theme.css                 편 색
      story/*.txt order.json    이야기 글
      icon.png                  런처 아이콘
      DESIGN.md HISTORY.md HANDOVER.md
    02-yokai/ … 10-railway/
    00-jamahou/                 (선택) 원작 "마법은 통해"도 같은 엔진으로 옮기면 공개 저장소와 한 번에 관리
  scripts/
    build.sh <편|all>           HTML + APK
    check.sh <편|all>           validate 3만 판 + (선택) full.mjs
  dist/                         빌드 결과 (git에 넣지 않음, 배포할 때만 Release나 Pages로)
  .gitignore                    dist/ keys/ *.p12 KEY_PASS* tests/shots/ build/apk 중간물 node_modules/
```

서명 키는 저장소 밖에 둡니다(6절).

## 3. 엔진 다섯 갈래

| 갈래 | 편 | 편마다 다른 파일 | 루트 글자 | 특별 결말 규칙 | 오프닝 | APK 정보 위치 | 검사 스크립트 | 고백 결말 버그 |
|---|---|---|---|---|---|---|---|---|
| 1 | 1·2 | `game.json`, `src/js/game.js`(GAME: 저장 키, 플래그, 하트 색, 문턱, 첫 화면, 인물표 C), `src/js/i18n.js`(UI, REACT), `src/story/opening.json` | A/K/R/Z 고정 | book.js 안 (플래그 이름만 설정) | app.js `opening()`, 장면 `ms`, 4명 이상이면 두 줄 배치 | `game.json` + `build/apk/template/Main.java` | validate, quick, full | **고침** |
| 2 | 3·4 | `src/js/conf.js`(CONF: 루트 글자 li, 플래그, 하트, 인물표, **선언형 specials 배열**, 문턱, 오프닝, 아이콘), `i18n.js`, `src/theme.css`, `build/apk/app.json`, `build/apk/src/<패키지>/Main.java` | 설정 | conf.js의 선언형 배열 | `opening.js`, 장면 `t`·`nar`·`fx`, 마지막 제목 카드, 대사 장면은 그림을 올림(lift) | `app.json` | validate, quick, full, opening, icon | 고침(1.2) |
| 3 | 5·6 | `src/js/i18n.js`의 THEME(저장 키, 플래그 fl, 문턱 hi/hiCommon, 하트 색, 첫 화면, 오프닝), **인물표는 art.js 안, 색은 index.html 안** | A/K/R/Z 고정 | book.js 안 | app.js 안, 장면 `sec`·`close`, 배경과 인물을 다른 층으로 | `build/name.json` + `build/apk/tmpl/Main.java` + `make-key.sh` | validate, quick, full, opening | 고침(1.2) |
| 4 | 7·8 | `src/js/config.js`(UI, REACT, CAST, CFG: 루트 글자 LI·문턱·플래그·힌트·**special() 함수**, OPENING), `src/theme.css`, `DESIGN.md`, `WRITING.md` | 설정 | CFG.special 함수 | `opening.js`, 장면 `ms`·`fx` | **axml.py와 build.sh에 직접 적힘**, `build/apk/src/<패키지>/Main.java` | validate(`--file` 지원), full | 고침(1.2) |
| 5 | 9·10 | `src/js/game.js`(UI, REACT, CAST, CONFIG: 저장 키, 플래그+flagNeed, 문턱, 하트 색, 첫 화면, 도전 카드 장식 ring, css, OPENING) | A/K/R/Z 고정 | book.js (문턱은 flagNeed에서) | app.js 안, 장면 `dur`·`who`·`fx`, 세로는 위쪽 56%에 그림, 가로는 전체 화면 | `build.sh` 맨 위 변수, `build/apk/src/<패키지>/Main.java` | validate, quick, full | 고침(1.2) |

그 밖의 차이:

- **이야기 문법:** 모두 같고, 4갈래(7·8편)만 도전 쪽 종류가 둘 더 있습니다: `!b`(전투, 한 쪽에 2~3판), `!w`(소원, 물건 카드 + 그림 글자). 나머지는 `!s` 한 가지.
- **공통 장 파일:** 4갈래는 `common.txt` 하나, 나머지는 `c1.txt`(1·2장) + `c3.txt`(3·4장). `order.json`만 다르고 문법은 같습니다.
- **그림(art.js):** 갈래마다 머리 모양·장식·배경·동물을 따로 더했습니다. 같은 이름이 갈래마다 다른 그림일 수 있습니다(예: 배경 `shrine`은 1편과 7·8편에 모두 있음). 합칠 때 이름 충돌을 먼저 표로 만드세요(확인 안 함).
- **저장 키(localStorage):** 편마다 다르고, 이미 설치한 사람의 진행을 지키려면 **지금 값을 그대로** 써야 합니다.

| 편 | 저장 키 (`.v1` 진행, `.meta.v1` 앨범·단어장·설정·오프닝 본 여부) |
|---|---|
| 1 | `ssumtong-ja-edo` |
| 2 | `ssumtong-ja-yokai` |
| 3 | `ssumtong-ja.suiri` |
| 4 | `ssumtong-ja.uchu` |
| 5 | `ssumtong-ja5-osaka` |
| 6 | `ssumtong-ja6-manager` |
| 7 | `kotoquest` |
| 8 | `kotonoha` |
| 9 | `ssumtong-ja.nekojima` |
| 10 | `ssumtong-ja.railway` |

갈래마다 저장 데이터 모양(도전 성공 수, 플래그)이 조금 다를 수 있습니다. 아직 배포 전이라 통합 엔진에서 옛 저장을 읽지 못하면 처음 화면으로 돌아가게 두어도 큰 문제는 없지만, 읽는 쪽을 너그럽게(없는 칸은 기본값) 만드는 것을 권합니다.

## 4. 엔진 합치기 계획

**기준은 4갈래(7·8편)로 합니다.** 루트 글자·플래그·특별 결말이 모두 설정이고, 오프닝이 따로 떨어진 파일이며, `parse.js`가 다른 모든 편 문법을 읽고(확인함), 파일 하나만 검사하는 기능과 쓰기 규칙 문서(`WRITING.md`)가 있습니다.

다른 갈래에서 가져올 것:

1. 1갈래: 고백 결말 규칙 수정(`routeEnd['A,l,hi'] = [3]`), 오프닝에서 4명 이상을 두 줄로 놓는 배치, `quick.mjs`.
2. 2갈래: APK 정보를 JSON 하나(`app.json`)에서 읽는 방식(4갈래는 axml.py에 직접 적혀 있음), `opening.mjs`, `icon.mjs`(설정의 아이콘 장면으로 아이콘 그리기), 오프닝 대사 장면의 그림 올리기(lift)와 제목 카드.
3. 3갈래: `make-key.sh`(새 키 만들기), 오프닝의 배경·인물 층 분리.
4. 5갈래: 가로 화면 오프닝, 도전 카드 장식(ring), 설정의 css 주입, 편마다 다른 이름의 도전(마음 방울·여행 한마디 등)을 문구로 바꾸는 방식.
5. 모든 갈래: 각자 더한 art.js 그림(머리·장식·배경·동물)을 한 art.js로 모으기.

순서:

1. **옮기기만 하는 첫 커밋.** `games/NN-*/legacy/`에 지금 `source/`를 그대로 넣고, 각 편이 지금 방식으로 빌드되는지, 빌드한 HTML이 지금 `dist` HTML과 같은지 확인합니다. 인계 정리 때 공유 묶음을 풀어 10편 모두 HTML을 다시 빌드해 봤고, 10편 모두 dist HTML과 바이트까지 같았습니다(APK는 다시 빌드하지 않음).
2. **`engine/` 만들기.** 7편 엔진을 복사하고 위 1~5를 합칩니다. art.js 이름 충돌표를 만들어 겹치는 이름은 하나로 정하거나 이야기 글의 `bg=` 이름을 바꿉니다.
3. **편마다 설정 변환.** 각 갈래의 설정(game.js, conf.js, THEME, config.js, CONFIG)을 통합 `config.js` + `game.json` 모양으로 바꾸는 작은 변환 스크립트를 씁니다. 오프닝 장면의 길이 칸 이름이 갈래마다 다릅니다(`ms`, `t`, `sec`(초), `dur`). 나레이션도 `cap`/`nar`로 다릅니다. 하나로 정합니다(예: `ms`, `cap`).
4. **편마다 맞춰 보기.** 통합 엔진으로 빌드한 편이 (a) 구조 검사 문제 없음, (b) 3만 판에서 결말 50/50과 비슷한 분포, (c) `full.mjs` 통과, (d) 저장 키·패키지 이름 그대로, (e) 화면이 `screens/`와 크게 다르지 않은지(눈으로) 확인합니다. 한 편씩 옮기고, 다 옮긴 뒤 `legacy/`를 지웁니다.
5. **고백 결말 규칙 수정**을 통합 엔진에서 한 번에(3~10편 + 원작). 결말이 달라지는 수정이니 HISTORY에 적고 versionCode를 올립니다.

## 5. 빌드와 검사

지금(편 폴더의 `source/` 안). 편마다 조금씩 다르니 정확한 것은 그 편 `HANDOVER.md`:

```
node build/parse.js                     # 장·쪽·결말 개수 (24 / 164~168 / 50)
node tests/validate.mjs 30000 [--hi]    # 구조 검사 + 3만 판. "no issues"와 "endings reached 50 / 50"
node build/build.js [../dist/<파일>.html]
bash build/apk/build.sh                 # 서명 키는 ../keys (KEYS 환경 변수)
node tests/full.mjs [<파일>.html]        # 헤드리스 크롬 실제 플레이
```

통합 후 제안(아직 없음):

```
scripts/build.sh all        # 10편 HTML + APK → dist/
scripts/check.sh all        # 10편 validate 30000
scripts/check.sh 03 --full  # 한 편 헤드리스 플레이까지
```

필요한 도구: Node 18+, Python 3 + `fonttools` `brotli`, JDK 17+, Maven Central의 jar 3개를 한 폴더에(`TOOLS`, 기본 `/home/user/tools`): `com.google.android:android:4.1.1.4`(android.jar), `com.jakewharton.android.repackaged:dalvik-dx:16.0.1`(dx.jar), `com.android.tools.build:apksig:2.3.0`(apksig.jar). 안드로이드 SDK·Gradle은 필요 없습니다. 헤드리스 검사는 Playwright + 크로미움인데, 지금 스크립트는 이 작업 환경의 경로(`@sparticuz/chromium`, `/opt/node-tools/...`)에 맞춰져 있어서 `tests/lib.mjs`를 일반 `npx playwright` 설치에 맞게 고쳐야 합니다.

## 6. 데이터 형식

### 이야기 글 (`story/*.txt`, 한 줄에 하나)

```
# 주석
== 키 | 1장 | 장 제목                    장 시작 (공통 c1~c4, 루트 X5 X6 X7A X7B X8)
=== 무리 이름                            결말 무리 시작 (endings.txt)
@쪽ID bg=배경 cast=A:h me:n [n=다음쪽]    새 쪽. cast는 이 쪽 칸 그림의 기본 인물:표정
n 나레이션                                한국어. {N}은 주인공 이름, {N은} {N이} 처럼 조사 자동
me:o 생각                                 주인공 한국어 속마음. 'jp|뜻'이면 일본어로 말함. mg = 두 번째 옷의 주인공
*A:c 日本語[にほんご]|뜻                    인물 대사. 앞의 * = 이 쪽의 뜻 맞히기 문제 칸 (쪽마다 하나)
x ピカッ|번쩍  {cast=me:o}               효과음. 줄 끝 {bg=…;cast=…;close;wide}로 그 칸만 그림 바꿈
? 오답1 | 오답2                           뜻 맞히기 오답 두 개
w 光[ひかり]=빛 / 星[ほし]=별               오늘의 단어
r 한국어 대답 [> 일본어] | 효과 | 반응(인물:REACT키) | 갈 쪽
!s 正解=뜻 | 오답1 / 오답2 / 오답3 [| 안내]          말하기 도전 (실패하면 쪽ID+f 쪽을 거쳐 감)
!b 状況[じょうきょう]|상황 => 命令=명령 | 오답1 / 오답2 / 오답3     전투 한 판, 한 쪽에 2~3줄 (7·8편 엔진)
!w 願い|소원 => 傘[かさ]=우산 ☂ | 花[はな] 🌸 / 魚[さかな] 🐟 / 鈴[すず] 🔔   소원 (7·8편 엔진)
t 결말 제목 / h 결말 힌트
```

- 효과 토큰: `A2`(그 인물 호감 +2), 플래그 이름+숫자(`tea1`), `br:A|B`(6장 끝 함께/혼자), `fin:k|l|r`(8장 고백: 일본어/한국어/숨김), `route:<글자>|auto`(4장 끝), `mg`(옷 갈아입기).
- 갈 쪽: 쪽ID, `ROUTE`, `END`. 비우면 다음 쪽.
- 쪽 규칙(validate가 검사): 본편 4~6칸, 문제 칸 1, 오답 2, 단어 1 이상, 대답 2 이상(도전 쪽은 대답 대신 도전 줄). 결말 3~6칸 + 제목. 한자에는 반드시 읽는 법. 일본어 칸에 한글 금지(한국어 발음은 カタカナ로).
- 구조: 공통 4장(장마다 8쪽 + 실패 쪽 1) = 36쪽, 루트마다 32쪽(5장, 6장, 7장A 또는 7장B, 8장) × 4 = 128쪽. 9·10편은 몇 쪽 더 있음(167·168쪽).
- **쪽 ID는 바꾸지 말고 추가만** 합니다. 이어하기·앨범·장 스냅숏이 ID로 저장됩니다.

### 결말 고르기 (book.js `resolve`)

1. 3% 꿈 결말(X6) → 높은 호감 + 다른 세 명도 공통 문턱 이상(X1) → 낮은 호감에서 플래그 조건(X5, X3, X4) → 낮은 호감 + 숨김 + 이해도·도전 낮음(X2).
2. 진 엔딩 1번: 높은 호감 + 일본어 고백 + 이해도 80% + 도전 60% 이상 + A 갈림.
3. 나머지는 `routeEnd['갈림,고백,호감']` 표에서 무작위(판마다 고정된 난수).
4. "높은 호감" = 루트 인물 호감 ≥ 편 설정의 `hi[루트]`. 편마다 3만 판 시뮬레이션의 중앙값 근처로 맞췄습니다(`validate.mjs --hi`).

### 오프닝 장면

갈래마다 칸 이름이 다르지만 담는 것은 같습니다. 통합 형식 제안:

```
{ "bg": "배경", "cast": [["A","h"],["me","o"]], "cap": "위쪽 설명(한국어)", "jp": "일본어 대사(읽는 법 포함)", "ko": "한국어 자막",
  "who": "말하는 인물", "fx": "zoom|panL|panR|shake|fade", "ms": 4000, "title": 1 }
```

**마루코짱(안내 요정, 2026-12-29):** 10편 모두 오프닝에 마루코짱 장면 3개가 있습니다. 장면에 `mk`(표정 h·n·w·o), `mkSay`(말풍선 글), `mkJp`(선택, 배우는 말 한 줄), `mkLow`(선택, 말풍선을 아래 자막 자리에)를 더하는 방식이라 위 통합 형식에도 그대로 붙습니다. 캐릭터·말풍선·CSS는 `maruko.js` 한 파일(원본 `/mnt/project-files/maruko/`, 편마다 `src/js/maruko.js` 사본, 지금 10편 모두 같은 파일)이고, 엔진마다 오프닝 그리는 곳에 `MARUKO.html(장면, { ja, sub })` 한 줄을 붙였습니다(붙인 위치는 편마다 HANDOVER.md "마루코짱" 절). 통합 엔진에서는 `engine/maruko.js`로 두고 빌드가 스크립트 맨 앞에 넣으면 됩니다. 이 빌드부터 10편 모두 versionCode 2(버전 1.1).

동작은 모두 같습니다: 첫 실행에 자동 재생(`meta.opSeen`), 화면 누르면 다음, 건너뛰기, 처음 화면에서 다시 보기, 안드로이드 뒤로 가기 = 건너뛰기, 일본어 음성이 있는 기기에서만 대사 읽기. 동영상 파일 없이 SVG + CSS라 용량이 거의 늘지 않습니다.

## 7. 서명 키 다루기

- 편마다 `NN-*/keys/key.p12` + `KEY_PASS.txt`(비밀번호). 10편 모두 다른 키입니다. 원작과 라오스·태국 썸통 게임들의 키도 각 폴더의 `build/apk/keys/`에 따로 있습니다.
- **git에 넣지 않습니다.** 저장소에는 `.gitignore`(`keys/`, `*.p12`, `KEY_PASS.txt`)를 둡니다. 공유용 묶음 `ja-series-source.zip`에도 넣지 않았습니다(목록으로 확인함).
- 새 저장소에서는 키를 저장소 밖(예: `~/.ssumtong-keys/<편 id>/`)에 두고 `KEYS` 환경 변수로 빌드 스크립트에 알려 줍니다.
- **키를 잃으면 이미 설치된 앱을 업데이트할 수 없습니다.** 지금 키는 이 작업 공간의 프로젝트 폴더에만 있으니, Min이 직접 안전한 곳(비밀번호 관리자나 오프라인 백업)에 따로 보관해 두는 것을 권합니다.
- Google Play에 올리려면 Play 앱 서명, AAB 형식, 그때의 targetSdk 요구 사항을 따로 맞춰야 합니다(지금 APK는 직접 설치용, minSdk 24 · targetSdk 34).

## 8. 알려진 문제

1. ~~고백 결말 규칙 버그~~ **고침 (2026-12-29, 버전 1.2 / versionCode 3).** 3~10편과 원작 "마법은 통해"의 `book.js` `routeEnd['A,l,hi']`를 `[3]`으로 바꿔 1·2편과 같게 했습니다. 각 편 `tests/confession.mjs`(시리즈 맨 위 `confession-test.mjs`와 같은 파일)로 고백 대답과 결말이 맞는지 검사합니다. 1·2편은 바뀐 것이 없어 1.1 그대로입니다. 라오스·태국 썸통 세 편에도 같은 규칙 줄이 있지만, 그쪽 결말 2번은 고백 언어를 말하지 않는 데이트 장면이라 고치지 않았습니다(앨범 힌트만 '한국어 고백'으로 보임).
2. **실제 기기 시험 없음.** 10편 모두 헤드리스 크롬과 APK 서명 검증까지만 했습니다. 설치, WebView에서 오프닝 CSS 애니메이션, 일본어 읽어 주기, 뒤로 가기, 작은 화면·태블릿 가로, 아이폰 사파리는 확인 전입니다.
3. **일본어 원어민 검수 전.** 문장은 Claude가 썼습니다. 특히 5편 간사이 말투, 6편 경어·비즈니스 표현, 2편 료칸 경어, 7편의 거친 명령 표현(7편 HISTORY의 확인 목록), 실패 쪽의 말장난.
4. **결말 9번이 매우 드묾** (B 갈림·높은 호감·한국어 고백, 3만 판 중 20~40번). 7장B의 호감 보상이나 문턱을 조정하면 됩니다.
5. 3·4편: 나레이션 칸은 인물을 3명까지만 그림(특별 결말 X1에서 일부만 보임).
6. 5편: 한자 두 글자 단어의 후리가나가 글자마다 넓게 퍼져 보일 수 있음(원작과 같은 방식, 다른 편도 같을 수 있음).
7. 오프닝은 무음(효과음·배경음 없음), 자동 진행 시간 고정(글자 크기 설정과 연동 안 함).
8. 5·6편 `source/build/apk/` 안에 빌드 중간물(`assets/index.html`, `gen/`, `classes.dex`)이 남아 있음. `.gitignore`에 있어서 저장소에는 안 들어가고, 공유 묶음에서도 뺐습니다.
9. 헤드리스 검사 스크립트가 이 작업 환경 경로에 맞춰져 있음(5절).
10. PWA(아이폰 홈 화면 앱)와 GitHub Pages 배포는 아직 안 함.

## 9. 다음에 할 일 (추천 순서)

1. Min이 서명 키 10개를 안전한 곳에 따로 보관.
2. 안드로이드 기기 한 대에서 10편 설치·오프닝·한 판 플레이 확인(특히 오프닝 애니메이션과 읽어 주기).
3. 새 저장소 만들기(2절 구조), 첫 커밋은 옮기기만(4절 1단계).
4. 통합 엔진(4절). 고백 결말 버그는 1.2(versionCode 3)에서 고쳤으니 다음 버전은 versionCode 4.
5. 일본어 원어민 검수(편마다 쓴 표현 목록을 뽑는 스크립트를 만들면 편함).
6. 필요하면 PWA + GitHub Pages(원작 `japanese-for-korean` 저장소 방식), 공개할 때는 `keys/`를 빼고 `source/`와 dist만.
7. 새 편을 만들 때는 `games/_template/`에서 시작: `config.js`, `theme.css`, `DESIGN.md`(장별 쪽 계획·결말 표), 이야기 글을 쓰면서 `validate --file`.

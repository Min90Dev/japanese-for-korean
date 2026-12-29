# CLAUDE.md: 썸통 일본어 시리즈

한국어 화면으로 일본어를 배우는 갈림길 만화 게임 시리즈입니다. 편마다 HTML 한 파일(오프라인)과 그 파일을 감싼 안드로이드 APK(권한 없음)를 만듭니다. 이 파일은 저장소 맨 위에 두는 작업 규칙이고, 자세한 배경은 `HANDOVER.md`와 `HISTORY.md`에 있습니다.

## 사용자

- 만든 사람은 Min. 한국어로 씁니다. 답과 문서는 한국어로.
- 대상 사용자: 일본어를 처음 배우는 한국어 화자. 화면·힌트·나레이션은 한국어, 인물 대사는 일본어(한자에 읽는 법).

## 저장소 구조 (통합 후 목표, HANDOVER.md 2절)

```
engine/      시리즈 공통 엔진 (app.js art.js book.js opening.js index.html, build/, tests/, fonts/)
games/NN-*/  편마다: game.json, config.js, theme.css, story/*.txt + order.json, icon.png, DESIGN.md, HISTORY.md
scripts/     build.sh, check.sh (편 하나 또는 all)
dist/        빌드 결과 (커밋하지 않음)
```

통합 전에는 `games/NN-*/legacy/`에 편마다 옛 엔진 사본이 있을 수 있습니다. 엔진 수정은 `engine/`에만 하고, legacy는 옮겨 맞춰 볼 때만 씁니다.

## 꼭 지킬 것

- **서명 키는 절대 커밋하지 않습니다.** `keys/`, `*.p12`, `KEY_PASS.txt`는 저장소 밖(`KEYS` 환경 변수로 경로 지정). 같은 키로 서명해야 설치된 앱이 업데이트되므로, 키를 새로 만들지 말고 없으면 멈추고 Min에게 묻습니다.
- **패키지 이름과 저장 키(localStorage)를 바꾸지 않습니다.** 편마다 값은 `HANDOVER.md` 3절 표에 있습니다. 바꾸면 기존 설치·진행이 끊깁니다.
- **쪽 ID는 바꾸거나 지우지 말고 추가만** 합니다. 이어하기·앨범·장 스냅숏이 ID로 저장됩니다.
- **앱 권한을 더하지 않습니다.** 인터넷 권한 없이 동작하는 것이 이 시리즈의 약속입니다. 외부 글꼴·CDN·분석 도구를 넣지 않습니다(글꼴은 쓰인 글자만 잘라 HTML에 넣음).
- 인물은 모두 창작, 주인공과 공략 인물은 모두 성인, 밝은 코미디·로맨스. 실존 인물·실제 가게·회사·방송·기존 작품 캐릭터 이름을 쓰지 않습니다. 실제 종교의 신 이름·교리도 쓰지 않습니다.
- **마루코짱(오프닝 안내 요정)은 시리즈 공통**입니다. `maruko.js` 원본 하나를 모든 편이 같이 씁니다(지금은 `/mnt/project-files/maruko/`, 통합 후 `engine/maruko.js`). 편마다 고치지 말고 원본을 고친 뒤 다시 복사·빌드합니다. Min이 보낸 참고 사진과 사진 속 이름표 글자는 저장소·빌드에 넣지 않습니다. 실존 인물 초상이 아니라 만화 캐릭터로 유지합니다.
- GitHub 공개 저장소(`Min90Dev/japanese-for-korean`의 `series/`·`hub/`)에 다시 올리거나 새 저장소·Pages를 만드는 일은 Min이 요청할 때만 합니다.

## 이야기 글 규칙

문법은 `engine/build/parse.js` 맨 위와 `HANDOVER.md` 6절, 쓰기 규칙은 `WRITING.md`(7편에서 가져옴).

- 한자에는 반드시 `漢字[よみ]`. 일본어 칸에 한글 금지(한국어 발음은 カタカナ: サランヘ). 한국어 나레이션 칸에는 `[よみ]` 표기를 쓰지 않습니다(괄호가 그대로 보임).
- 본편 쪽: 4~6칸, 뜻 맞히기 문제 칸(`*`) 1개, 오답 2개, 단어 1개 이상, 대답 2개 이상(도전 쪽은 도전 줄). 결말: 3~6칸 + 제목.
- 도전 쪽 `X` 뒤에는 실패 쪽 `Xf`. 성공하면 `Xf` 다음 쪽으로 갑니다.
- 1~2장은 인사·숫자·짧은 명령, 3~4장 ~て ください·~たい·~ない, 5~8장은 조금씩 어렵게. 한 칸 25자 안쪽, 확실한 표현만(원어민 검수 전).
- 결말을 더하거나 규칙을 바꾸면 `book.js`의 `routeEnd`·`resolve`, 편 설정의 힌트·특별 결말을 같이 고칩니다. 결말 글과 조건이 맞는지(일본어/한국어 고백 등) 확인합니다.

## 바꾼 뒤 반드시 돌릴 검사

```
node engine/tests/validate.mjs games/NN-* 30000     # "no issues" + "endings reached 50 / 50"  (통합 후 경로, 지금은 편 source/에서 node tests/validate.mjs 30000)
node engine/tests/validate.mjs games/NN-* 30000 --hi # 호감 문턱을 바꿀 때: 루트별 중앙값 근처로
scripts/build.sh NN                                  # HTML + APK, APK 서명 검증까지
node engine/tests/full.mjs games/NN-*                # 엔진·화면을 바꿨을 때: 헤드리스 크롬 실제 플레이
```

- 엔진(`engine/`)을 바꾸면 10편 모두 validate를 돌립니다.
- APK 안의 `assets/index.html`이 `dist`의 HTML과 같은지 확인합니다(`unzip -p … assets/index.html | cmp - dist/….html`).
- 새 버전을 낼 때는 `game.json`의 `versionCode`를 올립니다.
- 헤드리스 검사로 확인한 것을 "기기에서 된다"고 말하지 않습니다. 실제 기기 확인은 따로 적습니다.

## 빌드 도구

Node 18+, Python 3 + `fonttools` `brotli`, JDK 17+, Maven Central jar 3개(`TOOLS` 폴더): android.jar 4.1.1.4, dalvik-dx 16.0.1, apksig 2.3.0. 안드로이드 SDK·Gradle 없이 javac → dx → 직접 만든 매니페스트(axml.py) → zip → apksig v2 서명. 헤드리스 검사는 Playwright + 크로미움.

## 알려진 문제 (자세한 건 HANDOVER.md 8절)

- (고침, 1.2) 한국어 고백에 일본어 고백 결말이 나오던 `routeEnd['A,l,hi']` 버그. 결말 규칙을 바꾸면 `tests/confession.mjs <html>`을 돌립니다.
- 실제 기기 시험 없음, 일본어 원어민 검수 전.

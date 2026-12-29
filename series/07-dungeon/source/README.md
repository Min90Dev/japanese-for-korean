# 코토바 퀘스트 (썸통 일본어 시리즈 7편) — 소스

다시 만드는 법과 구조는 한 단계 위의 `HANDOVER.md`, 개발 기록은 `HISTORY.md`, 설계는 `DESIGN.md`, 이야기 쓰는 규칙은 `WRITING.md`.

```
node tests/validate.mjs 30000      # 구조 검사 + 결말 50개 도달 시뮬레이션
node build/build.js ../dist/kotoquest.html
bash build/apk/build.sh            # 서명 키는 ../keys (공유 금지)
node tests/full.mjs                # 헤드리스 크롬 실제 플레이
```

일본어 문장은 Claude가 쓴 것으로 원어민 검수 전, 실제 안드로이드 기기에서는 아직 시험 전입니다. 글꼴 Noto Sans JP (SIL OFL 1.1, `build/fontsrc/LICENSE`).

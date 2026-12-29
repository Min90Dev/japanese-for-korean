# 묶음 앱 아이폰 앱(앱스토어용 준비)

`hub/web/hub1`, `hub/web/hub2`(아이폰 홈 화면 웹 앱)을 [Capacitor](https://capacitorjs.com) 8로 감싼 아이폰 앱 껍데기입니다. 앱 안 내용은 웹 앱과 똑같고 인터넷·권한이 필요 없습니다.

| 앱 | 번들 ID | 이름 |
|---|---|---|
| hub1 | `net.ssumtong.hub.one` | 통해 모음집 1 |
| hub2 | `net.ssumtong.hub.two` | 통해 모음집 2 |

## 자동 빌드 (GitHub Actions `hub-ios`)

`hub/web`, `hub/ios-app`이 바뀌어 main에 올라가면(또는 Actions 탭에서 직접 실행) 돌아갑니다.

- `webkit-test`: 사파리와 같은 WebKit 엔진, 아이폰 15 화면으로 웹 앱을 열어 오프라인·저장·편 열기·일본어 읽어주기 다리·뒤로 가기를 검사. 화면은 `webkit-screens` 결과물.
- `ios-build`: 두 앱을 서명 없이 빌드해 `tonghae-hub1-ios-unsigned` / `tonghae-hub2-ios-unsigned` 결과물(IPA)로 올림.

**서명 없는 IPA는 아이폰에 바로 깔리지 않습니다.** 깔려면 Apple 서명이 필요합니다.

- 앱스토어·TestFlight: Apple Developer Program 가입(연 99달러, Min의 결정) → Mac의 Xcode에서 아래 순서로 열고 Signing & Capabilities에서 팀 선택 → Archive → App Store Connect에 올림.
- 내 아이폰에만 잠깐: 무료 Apple ID로 Xcode에서 직접 설치하면 7일마다 다시 설치해야 함.

## Mac에서 직접 열기

```
cd hub/ios-app
npm ci
node scripts/prepare.mjs hub1        # 또는 hub2. www/와 capacitor.config.json을 만듦
npx cap add ios --packagemanager SPM # 처음 한 번 (ios/ 폴더 생김)
cp ../web/hub1/icon-1024.png ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png
npx cap sync ios
npx cap open ios                     # Xcode가 열림
```

- 두 앱은 같은 `ios/` 폴더를 씁니다. 다른 모음집으로 바꿀 때는 `ios/`를 지우고 위 순서를 다시 하거나, 앱스토어에 낼 때 폴더를 둘로 나눠 저장소에 넣으면 됩니다(서명 설정이 남도록).
- 버전: `../source/hubs.json`의 versionName(앞 숫자)과 versionCode를 Actions가 MARKETING_VERSION / CURRENT_PROJECT_VERSION으로 넣습니다. Xcode에서 직접 빌드할 때는 Xcode에서 맞추면 됩니다.
- 앱 안에서는 서비스 워커를 쓰지 않습니다(필요 없음). 저장은 앱의 localStorage(웹 앱·사파리와 따로).

## 아직 안 한 것

- 실제 아이폰·시뮬레이터에서 실행 확인 안 함. 특히 앱 안(WKWebView)에서 일본어 읽어주기(speechSynthesis)가 되는지 기기에서 볼 것.
- 실제 결제(인앱 결제) 없음. 상점은 시험용.
- 앱스토어 심사용 개인정보 문구, 스크린샷, 연령 등급은 준비 안 함.

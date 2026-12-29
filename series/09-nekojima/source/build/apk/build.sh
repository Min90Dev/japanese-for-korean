#!/bin/bash
# APK 만들기 (안드로이드 SDK·Gradle 없이). 이 게임의 값은 바로 아래 다섯 줄.
APP=nekojima                       # dist/<APP>.apk
export APP_PKG=net.ssumtong.ja.nekojima APP_LABEL='고양이 섬 냥도 통해'
export APP_VCODE=3 APP_VNAME=1.2   # 새 버전은 APP_VCODE 를 올린다
KEYS=${KEYS:-$(cd "$(dirname "$0")/../../.." && pwd)/keys}   # 서명 키 폴더 (source/ 밖, 공유 금지)
# 도구(TOOLS 폴더, 기본 /home/user/tools): android.jar = com.google.android:android:4.1.1.4, dx.jar = com.jakewharton.android.repackaged:dalvik-dx:16.0.1, apksig.jar = com.android.tools.build:apksig:2.3.0 (모두 Maven Central)
# 서명 키: $KEYS/key.p12 (비밀번호 $KEYS/KEY_PASS.txt). 같은 키로 서명해야 설치된 앱이 업데이트된다. 키는 어디에도 올리지 않는다.
# 키가 없으면: keytool -genkeypair -keystore $KEYS/key.p12 -storetype PKCS12 -alias $APP -keyalg RSA -keysize 2048 -validity 10000
set -e; cd "$(dirname "$0")"
T=${TOOLS:-/home/user/tools}
mkdir -p assets && node ../build.js assets/index.html >/dev/null
rm -rf classes dexin && mkdir classes dexin
javac --release 8 -nowarn -cp $T/android.jar -d classes $(find src -name '*.java')
cp -r classes/net dexin/
java -cp $T/dx.jar com.android.dx.command.Main --dex --min-sdk-version=24 --output=classes.dex dexin
rm -rf gen && mkdir gen && python3 axml.py gen
python3 - <<'PY'
import zipfile
files = [('AndroidManifest.xml', 'gen/AndroidManifest.xml', False), ('resources.arsc', 'gen/resources.arsc', True), ('classes.dex', 'classes.dex', False),
         ('res/mipmap/ic_launcher.png', 'res/mipmap/ic_launcher.png', True), ('assets/index.html', 'assets/index.html', False)]
with open('unsigned.apk', 'wb') as fp:
    z = zipfile.ZipFile(fp, 'w')
    for name, path, stored in files:
        zi = zipfile.ZipInfo(name, date_time=(2026, 12, 28, 0, 0, 0)); zi.create_system = 0
        if stored:
            zi.compress_type = zipfile.ZIP_STORED; off = fp.tell() + 30 + len(name.encode()); zi.extra = b'\0' * ((4 - off % 4) % 4)
        else: zi.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(zi, open(path, 'rb').read())
    z.close()
print('packed')
PY
javac -nowarn -cp $T/apksig.jar -d . Sign.java
J="--add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED"
OUT=$(cd ../../.. && pwd)/dist/$APP.apk; mkdir -p "$(dirname "$OUT")"; rm -f "$OUT"
java $J -cp $T/apksig.jar:. Sign sign "$KEYS/key.p12" "$(cat "$KEYS/KEY_PASS.txt")" unsigned.apk "$OUT" && java $J -cp $T/apksig.jar:. Sign verify "$OUT"
rm -rf classes dexin unsigned.apk *.class gen classes.dex assets
ls -la "$OUT"

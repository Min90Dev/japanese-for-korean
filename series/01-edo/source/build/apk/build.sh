#!/bin/bash
# 썸통 일본어 시리즈 APK 만들기 (안드로이드 SDK·Gradle 없이). 패키지·앱 이름·파일 이름은 source/game.json 에서 읽는다.
# 도구(TOOLS 폴더, 기본 /home/user/tools): android.jar = com.google.android:android:4.1.1.4, dx.jar = com.jakewharton.android.repackaged:dalvik-dx:16.0.1, apksig.jar = com.android.tools.build:apksig:2.3.0 (모두 Maven Central)
# 서명 키: KEYS 폴더(기본: 이 게임 폴더의 keys/, 즉 source/ 바깥) 안의 key.p12 와 KEY_PASS.txt. 별칭은 game.json 의 alias.
#   같은 키로 서명해야 설치된 앱이 업데이트된다. 키는 어디에도 올리지 않는다. 키가 없으면 새로 만든다(처음 한 번).
# 새 버전은 game.json 의 versionCode 를 올린다.
set -e; cd "$(dirname "$0")"
T=${TOOLS:-/home/user/tools}
KEYS=${KEYS:-$(cd ../../.. && pwd)/keys}
J() { node -e "process.stdout.write(String(require('../../game.json')['$1']))"; }
PKG=$(J pkg); FILE=$(J file); ALIAS=$(J alias)
mkdir -p assets && node ../build.js assets/index.html >/dev/null && mkdir -p ../../../dist && cp assets/index.html ../../../dist/$FILE.html
rm -rf classes dexin gensrc && mkdir classes dexin gensrc
mkdir -p gensrc/$(echo $PKG | tr . /) && sed "s/__PKG__/$PKG/" template/Main.java > gensrc/$(echo $PKG | tr . /)/Main.java
javac --release 8 -nowarn -cp $T/android.jar -d classes $(find gensrc src -name '*.java')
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
if [ ! -f "$KEYS/key.p12" ]; then
  mkdir -p "$KEYS"; head -c 24 /dev/urandom | base64 | tr -d '/+=' > "$KEYS/KEY_PASS.txt"
  keytool -genkeypair -keystore "$KEYS/key.p12" -storetype PKCS12 -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$(cat $KEYS/KEY_PASS.txt)" -dname "CN=Ssumtong $ALIAS" >/dev/null 2>&1
  echo "new signing key in $KEYS (keep it private)"
fi
javac -nowarn -cp $T/apksig.jar -d . Sign.java
JO="--add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED"
OUT=../../../dist/$FILE.apk; mkdir -p ../../../dist; rm -f $OUT
java $JO -cp $T/apksig.jar:. Sign sign "$KEYS/key.p12" "$(cat $KEYS/KEY_PASS.txt)" unsigned.apk $OUT "$ALIAS" && java $JO -cp $T/apksig.jar:. Sign verify $OUT
rm -rf classes dexin gensrc gen unsigned.apk classes.dex assets *.class
ls -la $OUT

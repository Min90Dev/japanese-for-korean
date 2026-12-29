#!/bin/bash
# APK 만들기 (안드로이드 SDK·Gradle 없이). 시리즈 공통. 편마다 바뀌는 값은 app.json (패키지, 앱 이름, 키 별칭, 파일 이름, 버전).
# 도구(TOOLS 폴더, 기본 /home/user/tools): android.jar = com.google.android:android:4.1.1.4, dx.jar = com.jakewharton.android.repackaged:dalvik-dx:16.0.1,
#   apksig.jar = com.android.tools.build:apksig:2.3.0 (모두 Maven Central). java/javac 17 이상, python3, node, pyftsubset(fonttools+brotli).
# 서명 키: KEYS 폴더(기본: source/ 바깥의 ../keys = <편 폴더>/keys)의 key.p12 + KEY_PASS.txt. 같은 키로 서명해야 설치된 앱이 업데이트된다. 키는 어디에도 올리지 않는다.
#   키가 없으면 새로 만든다: keytool -genkeypair -keystore key.p12 -storetype PKCS12 -alias <별칭> -keyalg RSA -keysize 2048 -validity 10000
# 새 버전을 낼 때는 app.json의 versionCode를 올린다.
set -e; cd "$(dirname "$0")"
T=${TOOLS:-/home/user/tools}
KEYS=${KEYS:-../../../keys}
cfg() { python3 -c "import json;print(json.load(open('app.json',encoding='utf-8'))['$1'])"; }
PKGDIR=src/$(cfg pkg | tr . /)
[ -f "$PKGDIR/Main.java" ] || { echo "Main.java가 $PKGDIR 에 없음 (패키지 이름과 폴더를 맞출 것)"; exit 1; }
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
OUT=../../../dist/$(cfg apk); mkdir -p ../../../dist; rm -f $OUT
java $J -cp $T/apksig.jar:. Sign sign $KEYS/key.p12 "$(cat $KEYS/KEY_PASS.txt)" unsigned.apk $OUT $(cfg alias) && java $J -cp $T/apksig.jar:. Sign verify $OUT
cp assets/index.html ../../../dist/$(cfg html)
rm -rf classes dexin unsigned.apk *.class gen classes.dex assets
ls -la $OUT

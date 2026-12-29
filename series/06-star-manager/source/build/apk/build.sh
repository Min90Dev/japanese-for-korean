#!/bin/bash
# 썸통 일본어 시리즈 APK 만들기 (안드로이드 SDK·Gradle 없이). 패키지·앱 이름·파일 이름은 ../name.json 에서 읽는다.
# 도구(TOOLS 폴더, 기본 /home/user/tools): android.jar = com.google.android:android:4.1.1.4, dx.jar = com.jakewharton.android.repackaged:dalvik-dx:16.0.1, apksig.jar = com.android.tools.build:apksig:2.3.0 (모두 Maven Central)
# 그 밖에 필요: JDK 17+ (javac/java/keytool), python3, node, python3 fonttools+brotli (글꼴 줄이기)
# 서명 키: 이 편 폴더의 keys/key.p12 (별칭 app, 비밀번호 keys/KEY_PASS.txt). 없으면 make-key.sh 로 만든다. 같은 키로 서명해야 설치된 앱이 업데이트된다. 키는 어디에도 올리지 않는다.
# 새 버전은 ../name.json 의 versionCode 를 올린다.
set -e; cd "$(dirname "$0")"
T=${TOOLS:-/home/user/tools}
K=${KEYS:-../../../keys}   # 서명 키 폴더: 이 편 폴더의 keys/ (source/ 밖, 공유 금지)
read FILE PKG <<<"$(python3 -c "import json;n=json.load(open('../name.json'));print(n['file'],n['pkg'])")"
[ -f "$K/key.p12" ] || { echo "keys/key.p12 이 없어요. bash make-key.sh 로 새 키를 만드세요 (이미 배포한 앱이 있으면 원래 키가 필요해요)"; exit 1; }
mkdir -p assets && node ../build.js assets/index.html >/dev/null
rm -rf ./classes ./dexin ./gsrc && mkdir classes dexin gsrc
P=gsrc/$(echo "$PKG" | tr . /); mkdir -p "$P" && sed "s/__PKG__/$PKG/" tmpl/Main.java > "$P/Main.java"
javac --release 8 -nowarn -cp "$T/android.jar" -d classes $(find src gsrc -name '*.java')
cp -r "classes/$(echo "$PKG" | cut -d. -f1)" dexin/
java -cp "$T/dx.jar" com.android.dx.command.Main --dex --min-sdk-version=24 --output=classes.dex dexin
rm -rf ./gen && mkdir gen && python3 axml.py gen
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
javac -nowarn -cp "$T/apksig.jar" -d . Sign.java
J="--add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED"
OUT="../../../dist/$FILE.apk"; mkdir -p ../../../dist; rm -f "$OUT"
java $J -cp "$T/apksig.jar:." Sign sign "$K/key.p12" "$(cat "$K/KEY_PASS.txt")" unsigned.apk "$OUT" && java $J -cp "$T/apksig.jar:." Sign verify "$OUT"
rm -rf ./classes ./dexin ./gsrc ./unsigned.apk ./*.class
ls -la "$OUT"

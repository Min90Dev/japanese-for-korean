#!/bin/bash
# 통합 앱 APK 만들기 (안드로이드 SDK·Gradle 없이, 썸통 시리즈와 같은 방식). bash build/apk/build.sh <hub1|hub2>
# 도구(TOOLS, 기본 /home/user/tools): android.jar 4.1.1.4, dalvik-dx 16.0.1 (dx.jar), apksig 2.3.0 (모두 Maven Central). JDK 17+, python3, node.
# 서명 키: KEYS(기본 <hub-prototype>/keys/<hub>)의 key.p12 + KEY_PASS.txt. 키는 source/ 밖에 두고 어디에도 올리지 않는다.
set -e
HUB=${1:?hub1 또는 hub2}
cd "$(dirname "$0")"; A=$(pwd); SRC=$(cd ../.. && pwd); TOP=$(cd ../../.. && pwd)
T=${TOOLS:-/home/user/tools}; KEYS=${KEYS:-$TOP/keys/$HUB}
cfg() { python3 -c "import json,sys;h=[x for x in json.load(open('$SRC/hubs.json',encoding='utf-8'))['hubs'] if x['id']=='$HUB'][0];print(h['$1'])"; }
PKG=$(cfg pkg); COLOR=$(cfg color | sed 's/#/0xFF/'); FILE=$(cfg file)
W=$(mktemp -d); trap 'rm -rf $W' EXIT
python3 -c "import json;json.dump({'pkg':'$PKG','label':'$(cfg appLabel)','versionCode':$(cfg versionCode),'versionName':'$(cfg versionName)'},open('$W/app.json','w',encoding='utf-8'),ensure_ascii=False)"
cp axml.py Sign.java $W/; mkdir -p $W/src/$(echo $PKG | tr . /) $W/src/android/webkit $W/res/mipmap $W/assets
sed -e "s/__PKG__/$PKG/" -e "s/__COLOR__/$COLOR/g" tmpl/Main.java > $W/src/$(echo $PKG | tr . /)/Main.java
cp $A/JavascriptInterface.java $W/src/android/webkit/
node $SRC/build/build.mjs $HUB $W/assets/index.html >/dev/null
node $SRC/build/icon.mjs $HUB $W/res/mipmap/ic_launcher.png
cd $W
mkdir classes dexin
javac --release 8 -nowarn -cp $T/android.jar -d classes $(find src -name '*.java')
cp -r classes/net dexin/
java -cp $T/dx.jar com.android.dx.command.Main --dex --min-sdk-version=24 --output=classes.dex dexin
mkdir gen && python3 axml.py gen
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
PY
javac -nowarn -cp $T/apksig.jar -d . Sign.java
J="--add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED"
OUT=$TOP/dist/$FILE.apk; rm -f $OUT
java $J -cp $T/apksig.jar:. Sign sign $KEYS/key.p12 "$(cat $KEYS/KEY_PASS.txt)" unsigned.apk $OUT $(cfg alias) && java $J -cp $T/apksig.jar:. Sign verify $OUT
cp assets/index.html $TOP/dist/$FILE.html
cp res/mipmap/ic_launcher.png $TOP/screens/$HUB-icon.png
ls -la $OUT

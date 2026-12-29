#!/bin/bash
# 새 서명 키 만들기 (편마다 한 번만). keys/ 폴더는 절대 공유·업로드하지 않는다.
set -e; cd "$(dirname "$0")"; K=${KEYS:-../../../keys}; mkdir -p "$K"
[ -f "$K/key.p12" ] && { echo "이미 keys/key.p12 가 있어요. 지우면 설치된 앱을 업데이트할 수 없어요."; exit 1; }
PASS=$(head -c 18 /dev/urandom | base64 | tr -d '/+=')
echo -n "$PASS" > "$K/KEY_PASS.txt"
keytool -genkeypair -keystore "$K/key.p12" -storetype PKCS12 -storepass "$PASS" -keypass "$PASS" -alias app -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Ssumtong JA, O=Ssumtong" >/dev/null 2>&1
echo "$K/key.p12 만듦"

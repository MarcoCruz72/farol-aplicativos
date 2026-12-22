#!/usr/bin/env bash
# Monta o APK da Gestão Personalizável sem Gradle:
# aapt2 compile/link -> javac -> d8 -> zipalign -> apksigner (debug).
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
TOOLCHAIN="$HOME/workspace/toolchain-android"
export JAVA_HOME="$TOOLCHAIN/jdk-17.0.21.1+2"
export PATH="$JAVA_HOME/bin:$PATH"
SDK="$TOOLCHAIN/android-sdk"
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
BUILD="$APP_DIR/build"
OUT_APK="$APP_DIR/barbearia-personalizavel.apk"
KEYSTORE="$APP_DIR/debug.keystore"

rm -rf "$BUILD"
mkdir -p "$BUILD/compiled" "$BUILD/classes" "$BUILD/dex"

# 1) Recursos
"$BT/aapt2" compile --dir "$APP_DIR/res" -o "$BUILD/compiled/res.zip"
"$BT/aapt2" link \
  -o "$BUILD/unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$APP_DIR/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  "$BUILD/compiled/res.zip"

# 2) Código Java (contra android.jar, bytecode Java 8 p/ o d8)
mkdir -p "$BUILD/gen"
find "$APP_DIR/src" "$BUILD/gen" -name '*.java' > "$BUILD/sources.txt"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$ANDROID_JAR" \
  -d "$BUILD/classes" @"$BUILD/sources.txt" 2>/dev/null || \
javac -encoding UTF-8 --release 8 -cp "$ANDROID_JAR" -d "$BUILD/classes" @"$BUILD/sources.txt"

# 3) DEX
"$BT/d8" --lib "$ANDROID_JAR" --min-api 24 --output "$BUILD/dex" \
  $(find "$BUILD/classes" -name '*.class')

# 4) Classes no APK + alinhamento
cp "$BUILD/unsigned.apk" "$BUILD/with-dex.apk"
(cd "$BUILD/dex" && zip -q "$BUILD/with-dex.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD/with-dex.apk" "$BUILD/aligned.apk"

# 5) Assinatura de DEBUG (teste/distribuição direta; loja exigiria chave própria)
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass android -keypass android \
    -alias androiddebugkey \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Barbearia Personalizavel,C=BR"
fi
"$BT/apksigner" sign \
  --ks "$KEYSTORE" --ks-pass pass:android --key-pass pass:android \
  --ks-key-alias androiddebugkey \
  --out "$OUT_APK" "$BUILD/aligned.apk"

echo "OK: $OUT_APK"
ls -lh "$OUT_APK"
"$BT/aapt2" dump badging "$OUT_APK" > "$BUILD/badging.txt"
sed -n '1,8p' "$BUILD/badging.txt"
"$BT/apksigner" verify --verbose "$OUT_APK"

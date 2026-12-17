#!/usr/bin/env bash
# Usage: build.sh <applicationId> "<App Label>" <variant: classic|new> <out.apk>
# Builds a WebView APK from ../web with no Gradle (aapt2 + javac + d8 + apksigner).
set -euo pipefail
PKG="$1"; LABEL="$2"; VARIANT="$3"; OUT="$4"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TOOLS=/d/APK/_tools
export JAVA_HOME="$TOOLS/jdk/jdk-17.0.21.1+2"
J="$JAVA_HOME/bin"
BT="$TOOLS/bt/android-14"
AJAR="$TOOLS/plat/android-34/android.jar"
B="$ROOT/build/$VARIANT"
rm -rf "$B"; mkdir -p "$B/assets/www" "$B/gen" "$B/obj" "$B/dex"

# web assets + variant flag
cp -r "${WEB:-$ROOT/web}/." "$B/assets/www/"
echo "window.FH_VARIANT='$VARIANT';" > "$B/assets/www/variant.js"

sed -e "s/__PKG__/$PKG/" -e "s/__LABEL__/$LABEL/" "$ROOT/shell/AndroidManifest.xml" > "$B/AndroidManifest.xml"

"$BT/aapt2.exe" compile --dir "${RES:-$ROOT/shell/res}" -o "$B/res.zip"
"$BT/aapt2.exe" link -o "$B/base.apk" -I "$AJAR" --manifest "$B/AndroidManifest.xml" \
  -A "$B/assets" --java "$B/gen" --min-sdk-version 24 --target-sdk-version 34 \
  --version-code ${VCODE:-2} --version-name ${VNAME:-2.0} --rename-manifest-package "$PKG" "$B/res.zip"

"$J/javac.exe" -source 8 -target 8 -nowarn -bootclasspath "$AJAR" -cp "$AJAR" -d "$B/obj" \
  $(find "$ROOT/shell/src" -name '*.java') 2>&1 | grep -v "bootstrap\|warning" || true
"$J/java.exe" -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --min-api 24 --lib "$AJAR" \
  --output "$B/dex" $(find "$B/obj" -name '*.class')

cp "$B/base.apk" "$B/unsigned.apk"
python -I -c "import zipfile,sys; z=zipfile.ZipFile(sys.argv[1],'a'); z.write(sys.argv[2],'classes.dex'); z.close()" "$B/unsigned.apk" "$B/dex/classes.dex"
"$BT/zipalign.exe" -f -p 4 "$B/unsigned.apk" "$B/aligned.apk"

KS="$ROOT/forehint-demo.keystore"
[ -f "$KS" ] || "$J/keytool.exe" -genkeypair -keystore "$KS" -alias fh -storepass forehint -keypass forehint \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Forehint Demo" >/dev/null
"$J/java.exe" -jar "$BT/lib/apksigner.jar" sign --ks "$KS" --ks-pass pass:forehint --ks-key-alias fh \
  --out "$OUT" "$B/aligned.apk"
echo "Built $OUT"

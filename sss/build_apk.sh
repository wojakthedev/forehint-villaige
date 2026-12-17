#!/usr/bin/env bash
# Rebuild D:\APK\OUTPUT\5_SSS_Student_Support.apk from www/ (copies only the frame images app.js uses)
set -e
cd "$(dirname "$0")"
rm -rf stage && mkdir -p stage/bg
cp -r www/index.html www/style.css www/app.js www/data.js www/img stage/
for t in $(grep -oE "'[oc][0-9]{2}'|bg/[oc][0-9]{2}" www/app.js | grep -oE "[oc][0-9]{2}" | sort -u); do cp www/bg/$t.jpg stage/bg/; done
WEB="$PWD/stage" RES="$PWD/res" VCODE=${VCODE:-1} VNAME=${VNAME:-1.0} bash shell/build.sh com.sss.app "SSS" sss /d/APK/OUTPUT/5_SSS_Student_Support.apk

#!/bin/bash
# Builds oathwinter.apk from game/ and update.json. usage: app/build.sh <folder holding game/ and update.json> <out.apk>; needs aapt, apksigner, zipalign, dalvik-exchange, libandroid-23-java, a JDK and key.jks (kept out of the repository)
set -e; cd "$(dirname "$0")"; unset JAVA_TOOL_OPTIONS; FROM=$(realpath "$1"); OUT=$(realpath -m "$2"); J=/usr/lib/android-sdk/platforms/android-23/android.jar; KEY=${KEY:-key.jks}; W=$(mktemp -d)
mkdir -p $W/cls $W/stub $W/assets; javac -nowarn -source 8 -target 8 -bootclasspath $J -d $W/stub stub/android/webkit/*.java 2>/dev/null; javac -nowarn -source 8 -target 8 -bootclasspath $J -cp $W/stub -d $W/cls src/game/oathwinter/*.java 2>&1 | grep -v "^warning\|^Note\|warnings\?$" || true
[ -f $W/cls/game/oathwinter/MainActivity.class ]; dalvik-exchange --dex --min-sdk-version=26 --output=$W/classes.dex $W/cls
cp -r $FROM/game $FROM/update.json $W/assets/; aapt package -f -M AndroidManifest.xml -S res -A $W/assets -I $J -0 arsc -0 "" -F $W/raw.apk >/dev/null 2>&1 || aapt package -f -M AndroidManifest.xml -S res -A $W/assets -I $J -0 arsc -F $W/raw.apk
(cd $W && aapt add raw.apk classes.dex >/dev/null); zipalign -f -p 4 $W/raw.apk $W/al.apk
[ -f $KEY ] || keytool -genkeypair -keystore $KEY -storepass oathwinter -keypass oathwinter -alias oathwinter -keyalg RSA -keysize 3072 -validity 20000 -dname "CN=Oathwinter" 2>/dev/null
apksigner sign --ks $KEY --ks-pass pass:oathwinter --out $OUT $W/al.apk; apksigner verify --verbose $OUT | head -5; rm -rf $W; ls -la $OUT

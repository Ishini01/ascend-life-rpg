set -e
mkdir -p classes
export PATH="$PWD/android-15:$PATH"
aapt2 compile --dir source/res -o compiled.zip
aapt2 link -I android-35/android.jar --manifest source/AndroidManifest.xml --java gen -o app.apk compiled.zip
java -jar ecj.jar -proc:none -8 -bootclasspath android-35/android.jar -d classes source/*.java gen/life/aster/ascend/R.java
d8 --lib android-35/android.jar --min-api 26 --output . classes/life/aster/ascend/*.class
zip -q app.apk classes.dex
zipalign -f 4 app.apk aligned.apk
export STOREPASS=$(openssl rand -hex 18)
keytool -genkeypair -keystore test-$$.p12 -alias ascend -storepass:env STOREPASS -keyalg RSA -dname CN=AscendTest -validity 3650
apksigner sign --ks test-$$.p12 --ks-pass env:STOREPASS --out Ascend-20-Android.apk aligned.apk
apksigner verify --verbose Ascend-20-Android.apk

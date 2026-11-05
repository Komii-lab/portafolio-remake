#!/usr/bin/env bash
set -e

export JAVA_HOME=/home/mp/jdks/jdk-17.0.21+9
export ANDROID_HOME=/home/mp/Android/Sdk

echo "Compilando MP Admin APK..."
cd "$(dirname "$0")/../android-admin"
./gradlew assembleDebug

mkdir -p ../public/downloads
cp app/build/outputs/apk/debug/app-debug.apk ../public/downloads/mp-admin.apk
echo "APK compilado con éxito: public/downloads/mp-admin.apk"
ls -lh ../public/downloads/mp-admin.apk

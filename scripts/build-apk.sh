#!/usr/bin/env bash
set -e

export JAVA_HOME=/home/mp/jdks/jdk-17.0.21+9
export ANDROID_HOME=/home/mp/Android/Sdk

echo "Compilando MP Admin APK..."
cd "$(dirname "$0")/../android-admin"
./gradlew clean assembleDebug

mkdir -p ../public/downloads
cp app/build/outputs/apk/debug/app-debug.apk ../public/downloads/mp-admin.apk

APK_PATH=../public/downloads/mp-admin.apk
INFO_PATH=../public/downloads/mp-admin.apk.json
UPDATED_AT=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
SIZE=$(stat -c%s "$APK_PATH")
printf '{\n  "updatedAt": "%s",\n  "size": %s\n}\n' "$UPDATED_AT" "$SIZE" > "$INFO_PATH"

echo "APK compilado con éxito: public/downloads/mp-admin.apk"
ls -lh "$APK_PATH" "$INFO_PATH"

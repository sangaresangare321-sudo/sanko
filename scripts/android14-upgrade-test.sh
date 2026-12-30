#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

BASELINE_APK_URL="https://github.com/sangaresangare321-sudo/sanko/releases/download/v1.0.0/app-release-signed.apk"
BASELINE_APK="/tmp/sanness-existing-1.0.0.apk"
PACKAGE_NAME="io.github.sangaresangare321_sudo.sanko"
CANDIDATE_APK="twa/app-release-signed.apk"

curl -fL --retry 3 "$BASELINE_APK_URL" -o "$BASELINE_APK"
"$ANDROID_HOME/build-tools/34.0.0/aapt" dump badging "$BASELINE_APK" | grep -F "package: name='$PACKAGE_NAME'"

# Android can report sys.boot_completed before PackageManager is ready.
adb -s emulator-5554 wait-for-device
adb reconnect
PACKAGE_MANAGER_READY=false
for attempt in $(seq 1 60); do
  if adb -s emulator-5554 shell cmd package list packages >/dev/null 2>&1; then
    PACKAGE_MANAGER_READY=true
    break
  fi
  adb reconnect
  sleep 5
done

if [[ "$PACKAGE_MANAGER_READY" != "true" ]]; then
  echo "::error::Le service PackageManager Android 14 ne devient pas disponible après 5 minutes."
  adb -s emulator-5554 logcat -d -t 2000 || true
  exit 1
fi

install_with_retry() {
  local apk="$1"
  local description="$2"

  for attempt in 1 2 3; do
    if adb -s emulator-5554 install "$apk"; then
      return 0
    fi
    echo "Installation $description échouée (tentative $attempt/3); reconnexion ADB et vérification du service."
    adb reconnect
    sleep 10
    adb -s emulator-5554 shell cmd package list packages >/dev/null 2>&1 || true
  done

  echo "::error::Échec de $description après trois tentatives."
  adb -s emulator-5554 logcat -d -t 3000 || true
  return 1
}

install_with_retry "$BASELINE_APK" "de la version historique"

for attempt in 1 2 3; do
  if adb -s emulator-5554 install -r "$CANDIDATE_APK"; then
    break
  fi
  if [[ "$attempt" -eq 3 ]]; then
    echo "::error::La mise à jour par-dessus la version historique échoue après trois tentatives."
    adb -s emulator-5554 logcat -d -t 3000 || true
    exit 1
  fi
  adb reconnect
  sleep 10
done

adb -s emulator-5554 shell dumpsys package "$PACKAGE_NAME" | grep -F "versionName=$RELEASE_VERSION"
echo "Mise à jour de l'application existante réussie sur un émulateur Android 14."

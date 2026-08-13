# Router Control — Huawei E5573s Admin App

Full-featured mobile app for managing your Huawei E5573s over the local
HiLink API (`http://192.168.8.1/api/...`). Covers dashboard, WiFi
(basic + advanced), connected devices, security/firewall, DMZ, UPnP,
admin password, and reboot.

## What's covered

**Main tabs:**
- **Dashboard**: signal, network type, battery, connected device count, data usage
- **WiFi**: SSID/password, hidden SSID, WPS on/off
- **Devices**: live connected device list, full disconnect (MAC filter), internet-only block (device stays on WiFi but loses internet)
- **WAN**: connection status, WAN IP, network type, built-in download speed test
- **Advanced**: firewall, UPnP, DMZ, admin password change, reboot

**More menu:**
- **Network Access**: guest network (separate SSID/password), MAC filter (blacklist or whitelist mode), DHCP static IP reservation
- **Port Forwarding**: add/remove NAT rules (name, device IP, port, TCP/UDP)
- **SMS**: read inbox, send messages (if your SIM/plan supports SMS)
- **Cellular**: SIM PIN unlock, network mode lock (Auto/2G/3G/4G)
- **WiFi Schedule**: automatic WiFi radio on/off timer

**App-level:**
- Biometric app lock (fingerprint/face) if your phone supports it
- Secure credential storage via Android Keystore (`expo-secure-store`)

`src/api/routerApi.js` has extra functions already wired for things the
UI doesn't show yet (guest network / multi-SSID, MAC allow/deny list,
DHCP static leases, port forwarding, SMS, PIN unlock, scheduled WiFi
on/off). You can wire these into new screens later using the same
pattern as the existing screens.

## Important limitation — please read

This app only talks to your router's **existing published API** — the
same one the browser admin page (`192.168.8.1`) uses. It does not
unlock, bypass, or access anything beyond what your router's firmware
already exposes to a logged-in admin. Some endpoints (band lock, cell
lock, guest network) may return "not supported" depending on your
exact firmware version — that's a device limitation, not a bug.

I compared this app against a similar commercial "Router Manager" app
on the Play Store and matched its legitimate, documented features
(internet-only blocking, WAN status, speed test, secure credential
storage, biometric app lock). One thing intentionally left out: that
app's listing mentions some features need "telnet access to the
router shell" on certain models — that's a different, lower-level
access method than the HiLink HTTP API this app uses, and isn't
included here.

## How to build the APK (no Android Studio needed)

You'll use Expo's free cloud build service. Takes about 10–15 minutes,
all from your computer's terminal.

1. **Install Node.js** (if you don't have it): https://nodejs.org (LTS version)

2. **Open a terminal in this project folder** and install dependencies:
   ```
   npm install
   ```

3. **Install the Expo/EAS CLI globally**:
   ```
   npm install -g eas-cli
   ```

4. **Create a free Expo account** (if you don't have one) at
   https://expo.dev/signup, then log in from the terminal:
   ```
   eas login
   ```

5. **Configure the project for your account** (first time only):
   ```
   eas build:configure
   ```
   Choose Android when asked.

6. **Build the APK**:
   ```
   eas build -p android --profile preview
   ```
   This uploads your code to Expo's servers and builds it there — you
   don't need Android SDK installed locally. It'll give you a link
   when done (also emailed to you) where you download the `.apk` file.

7. **Install on your Infinix Hot 50 Pro**:
   - Transfer the `.apk` to your phone (via USB, WhatsApp to yourself, Google Drive, etc.)
   - Open it — Android will ask to allow "install from unknown sources" the first time, tap Allow
   - Install and open

## Using the app

1. Connect your phone to the E5573s's WiFi network (not mobile data)
2. Open the app
3. Log in with your router admin username/password (default is usually `admin` / `admin`, or whatever you set)
4. The app remembers your login for next time (stored locally on your phone only)

## If a screen shows "—" or fails to load

That specific endpoint likely isn't supported by your firmware version.
The app is built defensively so one failing endpoint won't crash other
screens, but functionality varies slightly between Huawei firmware
builds. Guest network, SMS, PIN, and cell mode locking are the most
likely to vary — the E5573s is a hotspot/dongle, so some fields (like
port forwarding or DMZ) may behave differently than on a home router.

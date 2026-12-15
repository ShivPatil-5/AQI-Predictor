# AQI Predictor (Expo / React Native)

Opens on your phone through the **Expo Go** app by scanning a QR code.

## One-time setup
1. Install Node.js (LTS) on your PC from nodejs.org.
2. Install **Expo Go** on your phone (Play Store for Android, App Store for iPhone).

## Run it
In this folder open a terminal and run:

    npm install
    npx expo start

A QR code appears in the terminal.
- Android: open Expo Go and tap "Scan QR code".
- iPhone: scan it with the normal Camera app and tap the banner.

Your phone and PC must be on the same Wi-Fi. If the app does not load (college or public Wi-Fi often blocks it), run:

    npx expo start --tunnel

and scan the new QR code. It may ask to install a small helper package; say yes.

## Files
- `App.js`: the three screens (Today, Forecast, Health Advice).
- `aqiData.js`: live data from Open-Meteo, AQI categories, health advice, and the forecast function.

## Plugging in your ML model
Train the model in Python on your PC and serve it with a small FastAPI app that answers `GET /forecast` with:

    {"hours": ["13:00", "14:00", ...], "values": [142, 138, ...]}

Then set `ML_API_URL` at the top of `aqiData.js` to your PC's address, for example `http://192.168.1.5:8000`. Until then the app shows the free API's own forecast as a placeholder.

## Troubleshooting
- "Project is incompatible with this version of Expo Go": update the Expo Go app from the store.
- Stuck on the loading spinner: the phone cannot reach the internet; the app falls back to sample data after 10 seconds.
- QR scans but nothing loads: use `--tunnel`, or turn off the PC's firewall for private networks.

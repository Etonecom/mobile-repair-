# Firebase and APK roadmap

## Current foundation

- Claude AI database dependency removed from the application.
- Firestore is loaded through the Firebase compatibility SDK and exposed through the existing `db.doc()` / `db.collection()` shape.
- `js/firebase-config.js` is local-only and ignored by Git; use `js/firebase-config.example.js` as the template.
- `firebase.json`, `firestore.rules`, and `firestore.indexes.json` are included for Firebase tooling.
- `manifest.webmanifest` keeps the app installable as a PWA while the same web code is prepared for Capacitor.

## Before production

1. Create a Firebase project and Web app.
2. Copy `js/firebase-config.example.js` to `js/firebase-config.js` and fill the values.
3. Enable Firestore and deploy authenticated partner rules. The current rules are intentionally closed until Firebase Authentication is connected.
4. Migrate the current username/passcode flow to Firebase Authentication (email/password or a small server-side username mapping); do not rely on client-side SHA-256 as the final security boundary.
5. Add Firebase Storage for repair photos and receipts. Keep file bytes in Storage and metadata in Firestore.
6. Test Firestore indexes and offline behavior on Android Chrome.

## APK path

The recommended route is Capacitor after the web app and Firebase rules are stable:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "A and M Mobile Repair" "com.etonecom.amrepair"
npx cap add android
npx cap copy
npx cap open android
```

Keep application logic in browser-compatible modules, use relative paths, and avoid server-only APIs. Firebase Web SDK works inside the Capacitor WebView; native plugins can be added later for camera, file picker, notifications, and sharing.

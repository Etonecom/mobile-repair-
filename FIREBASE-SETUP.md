# Firebase setup

1. In Firebase Console, create a project and register a Web app.
2. Enable **Cloud Firestore**.
3. Copy the web configuration into `js/firebase-config.js` using `js/firebase-config.example.js`.
4. For local development, serve the repository over HTTP instead of opening `index.html` directly:

```bash
python3 -m http.server 3000
```

5. Deploy rules only after Firebase Authentication is implemented:

```bash
firebase login
firebase use YOUR_PROJECT_ID
firebase deploy --only firestore:rules,firestore:indexes,hosting
```

The committed rules intentionally deny all access until authentication and partner membership rules are finalized.

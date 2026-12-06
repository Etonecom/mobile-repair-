# Firebase setup

1. In Firebase Console, create a project and register a Web app.
2. Enable **Cloud Firestore**.
3. In **Build → Authentication → Sign-in method**, enable **Anonymous**. The visible app login
   remains username + password; Anonymous is only used silently so Firestore can require a session.
4. Copy the web configuration into `js/firebase-config.js` using `js/firebase-config.example.js`.
5. For local development, serve the repository over HTTP instead of opening `index.html` directly:

```bash
python3 -m http.server 3000
```

6. Deploy the simple authenticated-session rules:

```bash
firebase login
firebase use YOUR_PROJECT_ID
firebase deploy --only firestore:rules,firestore:indexes,hosting
```

The committed rules intentionally deny all access until authentication and partner membership rules are finalized.

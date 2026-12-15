# A and M Mobile Repair

የሁለት ሰው የስልክ ጥገና ሱቅ ገቢ/ወጪ መመዝገቢያ። Shared income & expense ledger for two partners.

## አቀማመጥ / Structure

```
index.html            Page shell. Loads CSS, then the scripts in order.
css/
  style.css           Design system, layout, components, dark mode.
js/
  config.js           Constants (names of days/months, payment types, titles)
  utils.js            Pure helpers (DOM, dates + Ethiopian calendar, money, hashing)
  state.js            All mutable app state in one place
  icons.js            SVG icons and ic() helper
  db.js               Firebase Firestore adapter  <-- the ONLY backend-specific file
  ui.js               Shared UI bits (error line, hero, empty state, undo bar)
  ledger.js           Data rules: totals, who may edit what, recurring expenses, delete
  export.js           Excel export model and workbook download helper
  auth.js             Sign in / sign up / sign out
  views/
    today.js          Today tab (balance, entry form, my entries)
    report.js         Report tab (daily, week/month, chart, monthly table)
    search.js         Search tab
    settings.js       Settings tab (recurring expenses, passcode)
  app.js              App shell, live subscriptions, layout, tab router
  main.js             Entry point: init()
```

Script order in `index.html` matters (classic scripts share globals). Do not reorder.

## ማስታወሻ / Important

- **Checks**: run `npm test` for pure ledger/date/escaping/ownership invariants; run `for f in js/*.js js/views/*.js; do node --check "$f"; done` and `git diff --check` before delivery.

- **Database**: `js/db.js` connects to Firebase Cloud Firestore through the
  compatibility SDK. Copy `js/firebase-config.example.js` to `js/firebase-config.js`
  and add the Web app values from Firebase Console. The local config is ignored by Git.
- The adapter intentionally keeps the existing API so the views do not need to know
  whether the app is running in a browser, a PWA, or later inside a Capacitor Android WebView:
  `db.doc(path).get() / set() / update() / delete() / onSnapshot()`,
  `db.collection(name).doc(id)`, `.get()`, `.orderBy('ts','desc').limit(n).onSnapshot()`.
- **Firebase rules**: `firestore.rules` is closed by default until Firebase Authentication
  and partner membership rules are configured. Do not deploy permissive rules to production.
- **Files**: use Firebase Storage for repair photos or receipts and keep only file metadata
  in Firestore. See `FIREBASE-SETUP.md` and `APK-ROADMAP.md`.
- **Data model** (collections/documents):
  - `users/<id>`            `{ name, hash, created }`
  - `entries/<id>`          `{ type:'in'|'out', pay:'cash'|'tele'|'cbe'|'ebirr'|'other', amount, note, by, uid, date:'YYYY-MM-DD', ts }`
  - `shop/recurring`        `{ items:[{ id, note, amount, freq:'d'|'w'|'m', day, skip:[], last }], applied:{} }`
- Entries with `type:'draw'` (old "personal expense") are read as `'out'`.
- The Report tab includes **Excel አውጣ**, which downloads a workbook containing a combined monthly summary and one daily-summary sheet per month. Export loads the complete shared `entries` collection from Firestore in pages instead of exporting only the app's 10,000-entry screen cache. Days with no entries are omitted from the exported detail sheets.
- The current passcodes are still client-hashed for compatibility with the first data model.
  Before production, migrate sign-in to Firebase Authentication and enforce partner access
  in Firestore and Storage rules.

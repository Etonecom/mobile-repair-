# Simple login mode

The app keeps the visible login as **username + password**. Users do not enter an email.

Firebase Authentication runs anonymously in the background only so Firestore can require an
authenticated session. The current app-level username/passcode record remains in Firestore,
which is intentionally simple for this two-partner shop but should not be used for sensitive
customer data without a later migration to full Firebase email/password authentication.

## One-time Firebase Console step

In **Build → Authentication → Sign-in method**, enable **Anonymous**, then save.

Deploy the matching rules with:

```bash
firebase deploy --only firestore:rules
```

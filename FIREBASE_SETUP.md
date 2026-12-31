# Firebase Setup & Subscription Notes — TRADE-O-PHOBIA

## 1. Provisioned Resources
- **Project ID:** `stellar-shape-r83d0`
- **Firestore Database ID:** `ai-studio-tradeophobia-ab420eef-fa47-47b2-ab77-f76314786728` (Enterprise Edition)
- **Authentication:** Google Sign-In only (provisioned automatically; no Email/Password setup required)
- **Security Rules:** `firestore.rules` (linted with `@firebase/eslint-plugin-security-rules` and deployed)

## 2. Authorized Domains
Under **Firebase Console → Authentication → Settings → Authorized domains**, ensure your preview and production domains are listed for Google popup sign-in:
- `ais-dev-q2c756fdsevxwjrdqd7gzn-777613040880.asia-southeast1.run.app`
- `ais-pre-q2c756fdsevxwjrdqd7gzn-777613040880.asia-southeast1.run.app`

## 3. Manual Call-to-Subscribe Payments & Plan Activation
No payment gateway or card collection exists on the website, and guest browsing is disabled. Everyone must sign in with Google and have an active **₹49** subscription (`plan: "paid"`) to access the simulator, companies, portfolio, scenarios, Academy, and progress.

Contact details shown to subscribers:
- Phone: `+919910388194`
- Instagram: `@code.gambit`
- Instagram: `@souel.in`

### How to activate a paid user in Firebase Console
1. Open **Firestore Database** → `ai-studio-tradeophobia-ab420eef-fa47-47b2-ab77-f76314786728`.
2. Open the **`users`** collection and select the customer's document (by their UID or email shown on the locked screen).
3. Change the **`plan`** field value from **`free`** to **`paid`** (string). If the field does not exist yet on an older user, add a string field named **`plan`** with value **`paid`**.
4. Save — the user's open app unlocks automatically in real time (or when they click **Check activation status**).

Users cannot edit their own `plan` field; `firestore.rules` enforces this on the server for all simulation, transaction, watchlist, learning, and scenario collections.

Virtual `SIM CREDITS` are never sold, withdrawn, transferred, or redeemed for money.

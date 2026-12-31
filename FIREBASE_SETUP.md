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

## 3. Manual Call-to-Subscribe Payments
No payment gateway or card collection exists on the website. There is a single **₹49** subscription arranged by contacting the SOUEL team directly:
- Phone: `+919910388194`
- Instagram: `@code.gambit`
- Instagram: `@souel.in`

Virtual `SIM CREDITS` are never sold, withdrawn, transferred, or redeemed for money.

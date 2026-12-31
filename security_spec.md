# TRADE-O-PHOBIA Security Specification

## Data Invariants
1. Every document under `/users/{userId}` belongs strictly to the authenticated user whose `request.auth.uid == userId`.
2. Protected game data (`simulation`, `transactions`, `watchlist`, `learningProgress`, `scenarioProgress`) requires both authentication AND `request.auth.token.email_verified == true`.
3. `virtualBalance` must always be a number `>= 0` and `<= 10000000`.
4. Transactions are append-only: `update` and `delete` on `/transactions/{txId}` are denied (except full user account cleanup via deleting owned docs). Wait: transactions remain immutable against updates (`allow update: if false;`), and delete is allowed only by the verified owner for explicit account deletion/reset.
5. `userId`, `uid`, `createdAt`, `simulationCreatedAt`, and `provider` are immutable after creation.
6. Timestamps (`createdAt`, `updatedAt`, `addedAt`) must equal `request.time`.
7. All document IDs match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
8. Public fictional catalog collections (`publicCompanies`, `publicScenarios`) are strictly read-only for clients.
9. All unmatched paths deny read and write access.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/userA`.
2. Authenticated `userB` reading `/users/userA/simulation/current`.
3. Unverified email/password user reading `/users/userA/simulation/current`.
4. Creating `/users/userA` with `uid: "userB"` (identity spoofing).
5. Updating `/users/userA` with shadow ghost field `isAdmin: true`.
6. Writing `/users/userA/simulation/current` with negative `virtualBalance: -500`.
7. Writing `/users/userA/simulation/current` with impossible balance `virtualBalance: 999999999`.
8. Forging transaction with `actionType: "DEPOSIT"` or `virtualUnits: -10`.
9. Updating an existing transaction document (tampering with ledger history).
10. Injecting a 1.5KB junk document ID in `/users/userA/watchlist/{longId}`.
11. Supplying a client-spoofed past timestamp `createdAt: 2020-01-01T00:00:00Z`.
12. Client attempting to write to `/publicCompanies/co-kestrel-photon`.

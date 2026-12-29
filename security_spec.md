# BoardMate 10 Security Specification

## 1. Data Invariants
- Every student profile document `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId` with verified email (`request.auth.token.email_verified == true`).
- Every subcollection document under `/users/{userId}/(targets|savedPapers|mockAttempts|mistakes|notes|bookmarks)/{docId}` requires the parent `/users/{userId}` document to exist (`exists(...)`), requires `isValidId(userId)` and `isValidId(docId)`, and enforces `data.uid == request.auth.uid` immutably.
- Timestamps (`createdAt`, `updatedAt`) must match `request.time` on create/update, and `createdAt` is immutable on update.
- All strings and arrays have bounded `.size()` checks to prevent resource exhaustion.
- Saved papers are immutable once created (no partial overwrites of archived AI papers); targets, mistakes, notes, and profile fields use explicit `affectedKeys().hasOnly(...)` action gates.

## 2. Adversarial Payloads Blocked
1. Unauthenticated read/write to `/users/{userId}` -> `PERMISSION_DENIED`.
2. Cross-user read/list/write to another user's `/users/{otherUid}/targets` -> `PERMISSION_DENIED`.
3. Unverified email account writing to `/users/{uid}` -> `PERMISSION_DENIED`.
4. Shadow field injection (`isAdmin: true`, `role: 'admin'`) on `/users/{uid}` create or update -> `PERMISSION_DENIED`.
5. Spoofed `uid` inside `/users/{uid}/mistakes/{id}` (`uid: 'someone_else'`) -> `PERMISSION_DENIED`.
6. Client-forged `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
7. Mutating `createdAt` or `uid` during `/users/{uid}` update -> `PERMISSION_DENIED`.
8. Oversized ID path variable (>128 chars or invalid characters) -> `PERMISSION_DENIED`.
9. Unbounded `selectedSubjects` array (>10 items) or invalid `mathTrack` enum -> `PERMISSION_DENIED`.
10. Orphaned subcollection write when `/users/{uid}` does not exist -> `PERMISSION_DENIED`.
11. Invalid `MistakeEntry.category` outside allowed enum -> `PERMISSION_DENIED`.
12. Modifying `paperContent` after creation or bypassing `affectedKeys().hasOnly(...)` -> `PERMISSION_DENIED`.

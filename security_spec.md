# ElectoLearn Security Specification

## 1. Data Invariants
1. A student profile (`users/{userId}`) can only be read, created, or updated by the verified owner (`request.auth.uid == userId`).
2. Student PII (`email`) is isolated under `users/{userId}/private/info` and strictly restricted to the owner.
3. All subcollections (`bookmarks`, `notes`, `quizAttempts`, `savedCircuits`, `activityDays`) require `isOwner(userId)`, `data.uid == request.auth.uid`, valid ID format (`^[a-zA-Z0-9_-]+$`), and bounded payload sizes.
4. Timestamps (`createdAt`, `joinedAt`, `updatedAt`) must match `request.time` on creation/update, and `joinedAt`/`createdAt` remain immutable on updates.
5. `list` queries on subcollections enforce `resource.data.uid == request.auth.uid`.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/users/uid1`.
2. Cross-user read on `/users/uid2` while authenticated as `uid1`.
3. Cross-user write on `/users/uid2/notes/n1` while authenticated as `uid1`.
4. Unverified email user attempting write to `/users/uid1`.
5. Shadow field injection (`isAdmin: true`) in `/users/uid1` create payload.
6. Identity spoofing (`uid: "uid2"`) inside `/users/uid1/bookmarks/b1`.
7. Client-forged `createdAt` timestamp not equal to `request.time` on `/users/uid1/notes/n1`.
8. Over-length string (>2000 chars) in `StudentNote.content`.
9. Unbounded array (>200 items) in `UserProfile.completedLessonIds`.
10. Over-length path ID (>128 chars or invalid chars) on `/users/uid1/bookmarks/invalid$id`.
11. Mutating immutable `joinedAt` or `uid` field on `/users/uid1` update.
12. Listing `/users/uid2/quizAttempts` while authenticated as `uid1`.

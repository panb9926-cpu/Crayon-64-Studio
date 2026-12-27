# Security Specification — Crayon 64 Studio Settings Sync

## 1. Access Model
- **Strict Private Ownership**: Settings profiles live at `/users/{userId}/settingsProfiles/{profileId}`.
- Only the authenticated owner (`request.auth.uid == userId`) can `get`, `list`, `create`, `update`, or `delete` their own profiles.
- Writes (`create`, `update`, `delete`) require a verified email (`request.auth.token.email_verified == true`), which Google Sign-In provides.
- All other paths are denied by default (`match /{document=**} { allow read, write: if false; }`).

## 2. Data Invariants
1. **Valid Document & Owner IDs**: Both `userId` and `profileId` must match `^[a-zA-Z0-9_-]{1,128}$`.
2. **Closed Schema**: Documents may only contain `ownerId`, `name`, `description`, `schemaVersion`, `settings`, `createdAt`, `updatedAt`.
3. **Immutable Ownership & Creation Time**: `ownerId` must equal `request.auth.uid` on create and cannot change on update. `createdAt` must equal `request.time` on create and cannot change on update.
4. **Fresh Server Timestamps**: `updatedAt` must equal `request.time` on both create and update.
5. **Bounded Strings & Maps**:
   - `name`: string, 1..64 chars
   - `description`: string, 0..160 chars
   - `schemaVersion`: integer `== 1`
   - `settings`: map containing only known top-level sections (`paper`, `crayon`, `appearance`, `audio`, `canvas`, `export`, `backdrop`, `screensaver`, `tools`, `misc`), each a map when present, with no image/blob data stored.
6. **Bounded Update Keys**: `update` may only modify `['name', 'description', 'schemaVersion', 'settings', 'updatedAt']`.
7. **Scoped Queries**: `list` requires `resource.data.ownerId == request.auth.uid`, so client queries must filter with `where('ownerId', '==', userId)` and enforce `limit(30)`.

## 3. Dirty Dozen Attack Scenarios (Prevented)
1. Unauthenticated read/write -> denied by `isOwner(userId)` / `isVerifiedOwner(userId)`.
2. Cross-user read/list/write (`userA` accessing `/users/userB/settingsProfiles`) -> denied by `request.auth.uid == userId`.
3. Unverified email write -> denied by `request.auth.token.email_verified == true`.
4. Spoofed `ownerId` field on create -> denied by `data.ownerId == request.auth.uid`.
5. Reassigning `ownerId` or backdating `createdAt` on update -> denied by immutability checks.
6. Client-forged `updatedAt` timestamp -> denied by `incoming().updatedAt == request.time`.
7. Extra arbitrary top-level fields (mass assignment) -> denied by `hasOnly(...)`.
8. Arbitrary unexpected top-level sections inside `settings` -> denied by `settings.keys().hasOnly(...)`.
9. Oversized `name` (>64) or `description` (>160) -> denied by `.size()` checks.
10. Wrong `schemaVersion` or non-map `settings` -> denied by type/value checks.
11. Malformed path IDs (`..`, spaces, huge strings) -> denied by `isValidId()`.
12. Accessing undeclared collections (e.g., `/admin`, `/publicProfiles`, `/test/connection`) -> denied by default-deny catch-all.

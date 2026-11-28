# Security Specification — Unique Beauty & Wellness Spa

## 1. Data Invariants

1. **Default Deny**: All unspecified Firestore paths deny read and write (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Admin Gate**: Admin operations require `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`uanusha017@gmail.com`) or a matching document at `/admins/$(request.auth.uid)`.
3. **PII Isolation**: `bookings` and `enquiries` contain guest PII (`client_email`, `client_phone`, `email`, `phone`). Public users may ONLY `create` records with forced initial states (`status == 'pending'` for bookings, `status == 'new'` and `admin_notes == ''` for enquiries). Reading (`get`/`list`), updating, or deleting bookings or enquiries is strictly restricted to `isAdmin()`.
4. **Draft Isolation on Blogs**: Unauthenticated visitors may only read or list `blogs` where `resource.data.status == 'published'`. Draft articles are visible exclusively to `isAdmin()`.
5. **Immutable Creation Timestamp & Temporal Integrity**: Every `create` requires `createdAt == request.time && updatedAt == request.time`. Every `update` requires `incoming().createdAt == existing().createdAt && incoming().updatedAt == request.time`.
6. **Strict Keys & Size Bounds**: Every collection enforces `hasAll(...) && hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, `isValidId()` on single-document operations, bounded string lengths, numeric ranges, and bounded arrays (`specialties.size() <= 8`).

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Shadow Field Injection on Booking Create**: Sending `{ ..., status: "pending", isPaid: true }` -> Rejected by `keys().hasOnly(...)`.
2. **Booking Status Escalation on Public Create**: Unauthenticated client submitting `{ ..., status: "confirmed" }` -> Rejected by `incoming().status == 'pending'`.
3. **PII Scraping on Enquiries**: Authenticated non-admin calling `getDocs(collection(db, 'enquiries'))` -> Rejected because `allow list` requires `isAdmin()`.
4. **PII Direct Get on Bookings**: Authenticated non-admin calling `getDoc(doc(db, 'bookings', 'bk_1'))` -> Rejected because `allow get` requires `isAdmin()`.
5. **Unverified Admin Email Spoof**: Token with `email: "uanusha017@gmail.com"` and `email_verified: false` -> Rejected by `request.auth.token.email_verified == true`.
6. **Self-Assigned Admin Escalation**: Non-admin attempting `setDoc(doc(db, 'admins', myUid), { ... })` -> Rejected because `/admins` write requires `isAdmin()`.
7. **Draft Blog Scraping**: Public user querying `blogs` without filtering `status == 'published'` -> Rejected by `allow list: if resource.data.status == 'published' || isAdmin()`.
8. **ID Poisoning**: Document creation with 500-character ID or invalid symbols `../hack` -> Rejected by `isValidId()`.
9. **Resource Exhaustion (1MB String)**: Creating an enquiry with a 50,000-character `message` -> Rejected by `data.message.size() <= 3000`.
10. **Client-Forged Timestamp**: Creating a service with a backdated `createdAt` -> Rejected by `data.createdAt == request.time`.
11. **Immutable Field Tampering**: Admin updating a booking while altering `createdAt` -> Rejected by `incoming().createdAt == existing().createdAt`.
12. **Unbounded Array Poisoning**: Updating `staff.specialties` with 20 entries or a non-string first element -> Rejected by `data.specialties.size() <= 8` and type check.

# Security Specification — STRONG MEDIATECH

## 1. Data Invariants
1. **Editorial RBAC & Anti-Escalation**: Only `strongg768@gmail.com` (verified email) or a user whose existing `users/{uid}` document has `role == 'admin'` may manage roles, sources, subscribers, or delete articles. Users creating their own profile cannot self-assign `admin`, `editor`, `writer`, or `journalist`.
2. **Draft Confidentiality**: Unauthenticated visitors and standard readers may only `get` or `list` articles where `status == 'published'`.
3. **PII Isolation**: User emails (`users/{uid}`) are readable only by the document owner or an admin. Newsletter subscriber emails (`newsletter_subscribers/{subId}`) are write-only (create) for visitors and readable/listable strictly by admins.
4. **Comment Relational Integrity**: Reader comments require a verified authenticated account, `authorUid == request.auth.uid`, and an existing parent article with `status == 'published'`.
5. **Strict Schema & Bounds**: Every document write validates required keys (`hasAll`), permitted keys (`hasOnly`), field types, string lengths, URL schemes (`https://`, `http://`, or `/src/assets/images/`), and bounded arrays (`size() <= MAX`).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Role Escalation Create**: Reader creates `/users/abc` with `{ role: "admin" }` -> `PERMISSION_DENIED`.
2. **Role Escalation Update**: Reader updates `/users/abc` changing `role` from `"reader"` to `"editor"` -> `PERMISSION_DENIED`.
3. **Email Spoofing**: Unverified account with `email: "strongg768@gmail.com"` and `email_verified: false` reads `/newsletter_subscribers` -> `PERMISSION_DENIED`.
4. **PII Scrape**: Authenticated reader attempts `list` on `/users` -> `PERMISSION_DENIED`.
5. **Subscriber Scrape**: Authenticated reader attempts `list` on `/newsletter_subscribers` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Editor creates `/articles/a1` including unknown key `injectedFlag: true` -> `PERMISSION_DENIED`.
7. **Draft Leak**: Public visitor requests `/articles/draft-1` with `status: "draft"` -> `PERMISSION_DENIED`.
8. **Comment Identity Spoof**: Verified user creates comment with `authorUid: "someone-else"` -> `PERMISSION_DENIED`.
9. **Orphan Comment**: Verified user creates comment under nonexistent `/articles/missing` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Visitor creates `/newsletter_subscribers/<200-char-invalid-id>` -> `PERMISSION_DENIED`.
11. **URL Scheme Injection**: Editor sets `coverImage: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
12. **Unbounded Payload**: User submits 5000-character comment or 100 tags -> `PERMISSION_DENIED`.

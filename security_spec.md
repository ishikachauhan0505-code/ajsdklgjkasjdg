# Loom & Market — Security Specification & Dirty Dozen Audit

## 1. Data Invariants
1. **Listing Ownership & Immutability**: A `/listings/{listingId}` document can only be created by an authenticated, email-verified user where `sellerId == request.auth.uid`, `status == 'active'`, and timestamps equal `request.time`. Neither `sellerId` nor `createdAt` can ever be mutated. Once `status == 'sold'`, the listing enters a terminal locked state.
2. **Active Marketplace List Isolation**: Public `list` and `get` queries on `/listings` are strictly evaluated against `resource.data.status == 'active' || (isSignedIn() && resource.data.sellerId == request.auth.uid)`. Draft, unlisted, or foreign non-active records cannot be scraped.
3. **Saved Wardrobe Privacy**: `/savedItems/{savedId}` documents are strictly private (`resource.data.userId == request.auth.uid`) on `get`, `list`, and `delete`.
4. **Order PII Isolation**: `/orders/{orderId}` stores recipient PII (`customerName`, `phone`, `address`, `postalCode`). Only the buyer (`resource.data.userId == request.auth.uid`) may `get`, `list`, or cancel (`confirmed -> cancelled`) their order.
5. **Master Gate & Atomicity on Order Line Items**: `/orders/{orderId}/lineItems/{lineId}` cannot exist without a valid parent `/orders/{orderId}` owned by `request.auth.uid` (verified via `getAfter` / `get`), and `incoming().orderId == orderId`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Listing**: Creating `/listings/l1` with `sellerId: "victim-uid"` while signed in as `"attacker-uid"` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Listing**: Creating `/listings/l2` with an extra ghost key `isFeatured: true` -> `PERMISSION_DENIED` (`hasOnly` rejects).
3. **ID Poisoning**: Creating `/listings/invalid$id..with..slashes` or a 500-char ID -> `PERMISSION_DENIED` (`isValidId` rejects).
4. **Unverified Email Bypass**: Creating `/orders/o1` when `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
5. **Timestamp Spoofing**: Creating `/listings/l3` with client-backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
6. **Array Size / Element Type Exhaustion**: Creating `/listings/l4` with `sizes: ["S","M","L","XL","XS","One Size","XXL"]` (7 items or invalid size) -> `PERMISSION_DENIED`.
7. **Value Poisoning on Update**: Updating `/listings/l1` `price` to `-50` or `title` to a 2000-char string -> `PERMISSION_DENIED` (`isValidListing` rejects).
8. **Terminal State Violation on Listing**: Updating `/listings/l1` when `existing().status == 'sold'` -> `PERMISSION_DENIED`.
9. **PII Cross-User Read on Orders**: Calling `get(/orders/victimOrder)` or `list(/orders)` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
10. **Order Total Manipulation / Negative Shipping**: Creating `/orders/o2` with `total: -10` or `shippingFee: -5` -> `PERMISSION_DENIED`.
11. **Terminal State Violation on Order**: Updating `/orders/o1` from `'cancelled'` back to `'confirmed'` -> `PERMISSION_DENIED`.
12. **Orphaned Order Line Item**: Creating `/orders/fakeOrder/lineItems/li1` where parent order does not exist or belongs to another user -> `PERMISSION_DENIED`.

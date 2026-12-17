# Sign-in area and /connect, reviewed (design-head, 2026-12-14)

plat-web's port (project/platform /21, /22; githost proposal/plat-web/23 at 2dca8f0c1), shot with its review serve (`apps/web/test/review-serve.ts`) in Chrome and WebKit, light 1440 and dark 390. The engines match; the sheets are WebKit.

Signed with two changes:
1. The header on /join, /join/claim, /join/refused and /join/link drops "Sign in" and "Get started", as /signin already does: nobody partway through the flow needs its start offered.
2. "You're already signed in": the primary names where it goes instead of "Continue".

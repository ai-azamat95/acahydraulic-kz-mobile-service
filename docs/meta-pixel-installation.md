# Meta Pixel 1011962731635546

The owner requested the basic Meta Pixel installation on acahydraulic.kz.

`client/index.html` loads `/analytics-gate.js` in the head. The same runtime is included in the head of standalone stock pages by `scripts/build-stock.mjs` and in eight existing static Parker detail pages; generated app/SEO pages inherit the shared head. With a valid marketing consent, it creates the standard `fbq` queue, loads Meta's asynchronous `fbevents.js` in the head, initializes pixel `1011962731635546` and queues one `PageView` per document. Repeated consent updates do not duplicate initialization or the initial page view. Domain-verification files, redirects and the OAuth callback are intentionally not tracked.

No optional vendor loads before consent. Analytics-only, denied, expired/reset consent, internal traffic and automation do not load Meta. Withdrawal queues Meta's consent revocation before the existing CSP/reload teardown and clears `_fbp`/`_fbc` cookies. An unconditional `noscript` tracking image is omitted because it would bypass the existing consent policy. Cookie descriptions in RU/KK/EN/ZH and the privacy policy name the new vendor.

This is the base pixel only: no advanced matching data, form values, Contact/Lead/Purchase events, CAPI, advertising configuration or business-result claims. SPA virtual page views are outside this installation; a new document queues the base PageView. Standalone stock pages reuse the existing shared consent runtime, including the previously configured vendors, only when their respective saved permissions allow them. Existing pending contact-attribution work is not included.

Verification: `server/analyticsGate.test.ts` covers consent, single initialization, excluded traffic, revocation and cookie removal. `tests/meta-pixel-installation.test.mjs` covers the head includes, no unconditional beacon and vendor disclosure. Browser checks must inspect the final rendered head and intercepted `fbq`/network calls with vendor requests blocked for synthetic scenarios. Meta Events Manager receipt is a separate account-side check and must not be inferred from HTTP availability, deployment, or a queued call.

Rollback: revert only the commit for this installation, pass the normal CI, then deploy through the existing Pages workflow. No account settings, prices, stock records or advertising budgets are part of this change.

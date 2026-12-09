# Backend rules for Sea Land Aquarium

- Database is Supabase Postgres. All changes are SQL files in `supabase/migrations/`.
- Money is stored in paise as `bigint`. Never use floats for money.
- Every table has Row Level Security (RLS) ON. No table is left open.
- Prices, totals and tax are always calculated on the server, never trusted from the browser.
- The `service_role` key is used only in Edge Functions and server code, never in the browser.
- Stock can never go below zero. Reservations use a row lock (`select ... for update`).
- Every change to price, stock, refund or role is written to `audit_log`.
- A Prohibited species can never be made Active and can never have a batch.
- Livestock cannot be sold until quarantine is complete and the livestock manager approves.
- Build P1 only. P2 features stay out until asked.
- Do not run anything on the live project. Dev project only.

# Loans

Loan support is still in progress. The backend can return active loans and loan offers through authenticated `GET /api/loans/active` and `GET /api/loans/offers` routes. Active loans also appear in the dashboard product slider.

The frontend has routes for an offer, form, confirmation and result. The offer and form screens contain some UI and account selection, but the full application, confirmation, SMS authorization and payout are not wired up end to end. The confirmation screen still contains placeholder values.

The presence of loan tables, a `LOAN` operation type or an OTP purpose does not mean the backend can execute a loan yet. Treat the loan screens as work in progress, not a completed financial operation.

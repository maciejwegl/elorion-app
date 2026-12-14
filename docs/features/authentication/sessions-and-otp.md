# Sessions and OTP

## Session

After a successful login, the backend creates a random session token, stores its hash in `sessions` and sends the token in an `elorion_session` cookie. The cookie is HttpOnly, SameSite=Lax, scoped to `/`, and marked Secure when `NODE_ENV=production`. Login currently creates a 12-hour session.

`authenticateSession` reads the cookie on protected routes, hashes the token and looks up a valid session. The user ID comes from that lookup, not from a transfer form. The browser sends the cookie with API requests.

For a newly verified device, the backend also creates an `elorion_device` cookie and stores a hash of the device token. The current trust period is 30 days.

There is a logout button in the UI, but no complete logout route or query-cache clearing flow is wired up yet. A cookie helper alone should not be treated as an implemented logout feature.

## SMS challenges

Registration, new-device login and external transfers use six-digit SMS codes. Codes are stored as HMAC hashes associated with a challenge, not as plain text. The challenge tracks its purpose, expiry, status and attempts. The current schema defaults to three attempts; login, registration and transfer challenges are created with a five-minute expiry.

The backend checks the challenge context when verifying a code. Registration and login support resending; transfer confirmation currently does not expose a resend endpoint. Internal transfers do not require OTP. Loan authorization is not complete even though `LOAN` exists as a challenge purpose in the data model.

SMS delivery goes through Sendly, so it can fail without a configured token or working provider. These mechanisms are part of a demo and should not be assumed to provide production-grade banking security.

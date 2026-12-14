# Registration

Registration is a four-step form:

1. Personal details and identity document.
2. Address, contact details and consents.
3. Phone verification by SMS.
4. Password creation.

The screen keeps the personal and contact draft in React state. The password is entered in the password step and the OTP code in the verification form; neither is part of the registration draft stored in `localStorage`.

## Validation and requests

The frontend validates the steps for feedback. The backend validates the submitted data again: required fields, an adult date of birth, document dates, country and postal code, phone, email and required consents. For PESEL, it checks the checksum and date of birth. A national ID already present in the database is rejected.

1. `POST /api/auth/register` validates the draft, saves a registration request and sends an SMS challenge. The registration request expires after 30 minutes.
2. `POST /api/auth/register/verify-otp` checks the code. `POST /api/auth/register/resend-otp` creates another challenge when allowed.
3. `POST /api/auth/register/complete` receives the verified challenge ID and password. The backend accepts passwords of 15 to 64 characters, checks the registration again and creates the user and related profile records in a SQL transaction.
4. The screen displays the generated customer number and links back to login. Registration does not automatically log the user in or create a bank account.

The registration request stores the submitted personal and contact data in the database while the process is pending. The password is hashed with Argon2 and is not included in that draft. SMS requires Sendly configuration; see [environment configuration](../../setup/environment-configuration.md).

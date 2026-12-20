# Demo data

`backend/db/seed.sql` contains sample application data, including a user and banking products. `mock-banks/database/seed.sql` contains synthetic external recipients used for verification tests. The mock banks seed is loaded automatically only when its database volume is initialized for the first time.

## Demo login

After applying `backend/db/seed.sql`, you can log in with this local demo account:

| Field | Value |
| --- | --- |
| Customer number | `48271936` |
| Password | `Elorion!Test#2026` |

Use this account only in the local development environment. Logging in from a new or unrecognized device may require an SMS OTP. The `76329934` customer number mentioned in a comment in `seed.sql` is not inserted by the seed and does not create a second demo user.

## Demo registration data

Use the following synthetic values to create a new account through registration. They are designed to pass frontend and backend validation:

### Personal information

| Field | Value |
| --- | --- |
| First name | `Anna` |
| Middle name | leave empty |
| Last name | `Testowa` |
| Date of birth | `1992-08-14` |
| Nationality | `PL - Polish` |
| National identification type | `PESEL` |
| National identification number | `92081412340` |
| Document type | `ID_CARD - Identity card` |
| Document number | `AAA123456` |
| Document issue date | `2021-06-15` |
| Document expiry date | `2031-06-15` |

The PESEL encodes `1992-08-14` and has a valid checksum. It must be entered without spaces.

### Address and contact

| Field | Value |
| --- | --- |
| Street | `Testowa` |
| Building number | `12` |
| Apartment number | leave empty |
| Postal code | `00-001` |
| City | `Warszawa` |
| Country | `PL - Poland` |
| Email | `anna.testowa@example.com` |
| Phone number | `real phone number that receives SMS` |
| Terms and conditions | checked |
| Privacy notice | checked |
| Marketing communications | unchecked (optional) |

Enter a real phone number that receives SMS. Registration and new-device login send a real SMS through Sendly, so `SENDLY_API_TOKEN` and `OTP_HMAC_SECRET` must be configured. The phone number must be eligible to receive messages because you must read and enter the received OTP code.

### Password

| Field | Value |
| --- | --- |
| Create password | `Test#Registration2026` |
| Confirm password | `Test#Registration2026` |

The password is 21 characters long and satisfies the 15-64 character backend and frontend limit.

A local user can instead be created through registration, provided SMS delivery and the rest of the environment are configured. Registration creates a user profile, not a set of bank accounts or transactions.

New-device login and registration need a verified SMS flow. Avoid using real personal information when experimenting with this project, and do not publish local credentials or tokens.

# Data model

The main PostgreSQL schema is in `backend/db/schema.sql`. It includes tables for users, authentication, products, transactions and operations. The mock banks database has its own schema in `mock-banks/database/init.sql`.

## Main groups

| Tables | Purpose |
| --- | --- |
| `users`, `user_profiles`, `user_personal`, `user_contact`, `user_addresses`, `user_consents`, `user_settings` | Login identity, profile, contact details, consents and preferences |
| `registration_requests`, `sessions`, `trusted_devices`, `otp_challenges` | Registration and authentication state |
| `accounts`, `cards`, `card_secure_data` | Accounts and cards; secure card data is separate |
| `loan_offers`, `loan_offer_commissions`, `reference_rates`, `loans`, `loan_installments` | Loan products and repayment data |
| `recurring_payments`, `categories`, `transactions` | Payments and transaction history |
| `pending_operations` | Prepared transfers and their state |
| `exchange_rates` | Defined in the schema, but not used by the current currency cache |

`login_history` is also defined in the schema; its presence alone does not mean every login event is currently written to it.

## Accounts and transactions

An account has a technical UUID (`accounts.id`) and a separate account number (`identification_value`). Cards and transactions reference the UUID and the owning user. `is_primary` identifies the primary account, with a partial unique index allowing at most one per user.

A transaction belongs to a user and account. It stores sender, recipient and product details alongside its signed amount and currency. An internal transfer creates an outgoing and an incoming entry linked by `transfer_id`; conversion details can be stored on the incoming entry.

## Operations and known schema gap

A prepared transfer is stored as a JSON payload in `pending_operations`; OTP challenges can refer to it. The code also expects an `execution_date` column and `SCHEDULED` status there, but neither exists in the committed schema or its current migration. This means the scheduling path and worker are not ready to work against a database created from these files alone.

The separate mock database contains `mock_banks` and `mock_bank_accounts`, with a test-only name for simulating a close match. It is not an external bank integration.

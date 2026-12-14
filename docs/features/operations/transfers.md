# Transfers

The transfer flow has form, confirmation and result routes. A transfer can be **internal**, between the current user's own accounts, or **external**, to a recipient checked against the mock banks database. The form also offers a future date, but scheduling has a schema gap described below.

```mermaid
flowchart TD
  Form["Fill in transfer form"] --> Prepare["POST /api/transfers"]
  Prepare --> Check["Backend validates and stores prepared operation"]
  Check --> Confirm["Confirm prepared transfer"]
  Confirm --> Type{"Transfer type"}
  Type -->|Internal| Process["Process authorized transfer"]
  Type -->|External| OTP["Send and verify SMS code"]
  OTP --> Process
  Process --> Date{"Execution date"}
  Date -->|Today| Execute["Execute and record transactions"]
  Date -->|Future| Schedule["Schedule for worker — schema update needed"]
```

## Form and preparation

`TransferForm` uses segmented controls for transfer type and the future-date option. Internal transfers use source and destination account selectors, including a swap action. External transfers use recipient name and IBAN. Both include a title, amount and date; selecting a future date shows a date input. The transfer draft lives in Redux while the user moves between steps.

The frontend provides form validation. `POST /api/transfers` repeats important checks on the backend, including type, amount, date, title, source ownership and status, balance, and recipient details. An internal destination must also belong to the user, be active and differ from the source. User identity comes from the session, not the request body.

On success the backend stores a prepared operation and returns its ID and confirmation details. The frontend caches those details in TanStack Query and passes the ID through route state. The pending authorization expires after ten minutes.

## Recipient check

`POST /api/transfers/verify-recipient` checks the account and name against the separate mock database. Preparation also performs the check for an external transfer.

- `MATCH`: normalized name matches the stored account holder.
- `CLOSE_MATCH`: normalized name matches the explicitly configured test name for that account.
- `REJECTED`: account is missing or inactive, or neither name matches.

Both `MATCH` and `CLOSE_MATCH` pass backend preparation; `REJECTED` does not. This is a deterministic simulation, not a real bank's recipient-verification service.

## Currency conversion

For internal accounts with different currencies, the backend gets a quote while preparing the transfer. Rates come from the Finwire FX API, are cached in backend process memory for 30 minutes, and are converted through PLN. If a refresh fails after a cached response exists, the service can return that older data marked `isStale`.

The prepared quote contains the source and target amounts, rate, date and source. Confirmation displays it, and execution uses the prepared target amount for the incoming transaction. The schema has an `exchange_rates` table, but this implementation does not use it as its cache.

## Confirmation and execution

`POST /api/transfers/:transferId/confirm` checks the stored operation. Internal transfers proceed without OTP. External transfers create a challenge and send an SMS; `POST /api/transfers/verify-otp` verifies it and processes the associated operation.

For immediate execution, the repository starts a PostgreSQL transaction, locks the operation and relevant account rows with `SELECT ... FOR UPDATE`, checks account state again, updates balances and writes transaction entries. An internal transfer debits the source and credits the destination; an external transfer only debits and records the local side. Errors in the ordinary immediate execution path cause a rollback.

Completed transfers invalidate cached account and transaction queries. External transfers are simulated: no funds are sent to the mock bank or a real payment network.

## Scheduled transfers

The service can mark an authorized future operation as `SCHEDULED`, and the worker is set up to look for due operations on startup and every 30 seconds, in batches of up to 50. It calls the same finalization function and logs failures.

**In progress:** the committed `pending_operations` schema has neither `execution_date` nor `SCHEDULED` in its status constraint, and the included migration does not add them. Scheduling and the worker therefore cannot work correctly against a database built from the committed schema alone.

There is also a distinction in error handling: for a scheduled operation, the repository catches certain `HttpError`s, marks the operation `REJECTED` and commits rather than rolling back. If such an error occurs after an earlier write, that path can commit partial changes. Scheduled execution needs this behavior reviewed and fixed before it can be treated as atomic.

## API at a glance

| Request | Purpose |
| --- | --- |
| `POST /api/transfers/verify-recipient` | Check external recipient |
| `POST /api/transfers` | Validate and prepare an operation |
| `POST /api/transfers/:transferId/confirm` | Confirm, or start external OTP |
| `POST /api/transfers/verify-otp` | Verify external transfer OTP |
| `GET /api/currency/quote` | Get a currency quote |

All of these routes require a session.

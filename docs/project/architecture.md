# Architecture

Elorion has three main parts: a React frontend, an Express API and PostgreSQL. There is also a separate PostgreSQL database with fake external bank accounts for recipient checks.

```text
elorion-app/
├── frontend/
│   └── src/
│       ├── app/             router, layouts and providers
│       ├── views/           screens and feature components
│       ├── components/      shared and dashboard components
│       ├── features/        Redux transfer draft
│       ├── hooks/           query, mutation and UI hooks
│       ├── services/        HTTP requests
│       ├── types/           frontend types
│       └── utils/           formatting and other helpers
├── backend/
│   ├── src/
│   │   ├── routes/          API routes and authentication middleware
│   │   ├── controllers/     HTTP input and responses
│   │   ├── services/        business logic
│   │   ├── repositories/    SQL and external data access
│   │   ├── workers/         scheduled transfer worker
│   │   └── config/          database connections
│   ├── db/                  schema, seed and migrations
│   └── tests/               unit tests
├── mock-banks/              simulated external bank database
└── docs/
```

## A typical request

```mermaid
flowchart LR
  View["React view"] --> Hook["Query hook"]
  Hook --> Client["Frontend service"]
  Client --> Route["Express route"]
  Route --> Controller
  Controller --> Service
  Service --> Repository
  Repository --> DB[("PostgreSQL")]
```

The response goes back through the same layers. Not every request follows every step exactly: authentication uses direct `fetch` calls, and some backend logic makes database queries directly from a controller or service.

Vite proxies `/api` to the backend during development. Protected routes use the session cookie to resolve the current user; the backend uses that user's ID when reading their data. See [sessions and OTP](../features/authentication/sessions-and-otp.md).

## Frontend state

- **TanStack Query** handles server data and request state. Transfer mutations invalidate account and transaction queries after completion.
- **Redux Toolkit** holds the shared transfer draft while moving between steps.
- **React Router** chooses the view and operation step. Component state handles local UI details.

The prepared transfer is kept in the query cache and its ID is passed in route state. Refreshing the confirmation page may lose that context; the screen asks the user to return to the form.

## API areas

| Prefix | Purpose |
| --- | --- |
| `/health` | Health check |
| `/api/auth` | Login, registration and their OTP flows |
| `/api/users/me` | Current user |
| `/api/accounts`, `/api/cards`, `/api/loans` | Product data |
| `/api/payments`, `/api/transactions` | Payments and transaction history |
| `/api/transfers` | Recipient checks, preparation and authorization |
| `/api/currency/quote` | Currency quote |

Routes outside authentication and health use session authentication. There is currently no implemented logout endpoint or frontend cache-clearing flow.

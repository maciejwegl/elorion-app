# Technology stack

## Frontend

| Technology           | What it does here                                           |
| -------------------- | ----------------------------------------------------------- |
| React and TypeScript | Components, screens and typed application code              |
| Vite                 | Local development server, API proxy and production build    |
| React Router         | Navigation, layouts and multi-step operation routes         |
| TanStack Query       | Fetching, caching and updating server data                  |
| Redux Toolkit        | Shared transfer draft                                       |
| CSS                  | Layout and styling, mostly alongside the related components |

Query and Redux have different jobs. Account and transaction responses live in the query cache; the transfer draft is client-side process state, so it lives in Redux. Small UI state stays in the component.

## Backend and supporting services

| Technology                      | What it does here                                              |
| ------------------------------- | -------------------------------------------------------------- |
| Node.js, TypeScript and Express | HTTP API, validation and business logic                        |
| PostgreSQL and `pg`             | Persistent data, SQL queries and database transactions         |
| Argon2                          | Password hashing and verification                              |
| Sendly                          | Sending OTP codes by SMS                                       |
| Finwire FX API                  | Exchange-rate data for currency quotes                         |
| Docker Compose                  | Local PostgreSQL containers, including the mock banks database |
| Vitest                          | Backend unit tests                                             |

The backend uses SQL directly rather than an ORM. The currency service currently caches rates in process memory, not in the `exchange_rates` table. More detail is in [transfers](../features/operations/transfers.md).

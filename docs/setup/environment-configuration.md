# Environment configuration

Environment files contain local credentials and are ignored by Git. Never commit real passwords, tokens or personal data.

There are three separate configurations. The root `.env.example` covers only part of what the application needs; it is not a complete template for the backend or mock banks.

## Main database container: root `.env`

Copy the root `.env.example` to `.env` and set:

| Variable                  | Purpose                          |
| ------------------------- | -------------------------------- |
| `POSTGRES_DB`             | Main database name               |
| `POSTGRES_ADMIN_USER`     | Initial PostgreSQL administrator |
| `POSTGRES_ADMIN_PASSWORD` | Administrator password           |

The example also lists `OTP_HMAC_SECRET`, but the backend loads its own environment from its working directory. Setting it only in the root file does not configure a backend started from `backend/`.

## API: `backend/.env`

The backend uses `dotenv` and reads these values:

| Variable                                                                                                         | Purpose                                                         |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`                                                        | Main database connection; port defaults to `5432`               |
| `MOCK_BANKS_DB_HOST`, `MOCK_BANKS_DB_PORT`, `MOCK_BANKS_DB_NAME`, `MOCK_BANKS_DB_USER`, `MOCK_BANKS_DB_PASSWORD` | Mock banks connection; port defaults to `5433`                  |
| `PORT`                                                                                                           | API port; defaults to `3000`                                    |
| `OTP_HMAC_SECRET`                                                                                                | Secret for hashing OTP codes: exactly 64 hexadecimal characters |
| `SENDLY_API_TOKEN`                                                                                               | Sendly token needed to send SMS codes                           |
| `NODE_ENV`                                                                                                       | In `production`, session and device cookies require HTTPS       |

Generate a unique OTP secret locally, for example with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`, and put the result in `backend/.env`. Keep it private.

## Mock banks container: `mock-banks/.env`

The mock banks Compose file expects `MOCK_BANKS_DB`, `MOCK_BANKS_USER`, `MOCK_BANKS_PASSWORD` and `MOCK_BANKS_PORT`. Point the backend's `MOCK_BANKS_DB_*` settings to that database and published port. These names are different from the backend connection variable names.

See [installation](installation.md) for the order to start the services.

# Installation

These steps are for a local development environment with empty databases. They do not set up a production system.

# Requirements

- Node.js and npm compatible with the versions in the frontend and backend package files
- Docker and Docker Compose
- Access to Sendly for flows that send SMS, and internet access for currency quotes

# 1. Configure and start PostgreSQL

Create the environment files described in [environment configuration](environment-configuration.md). From the repository root:

```powershell
docker compose up -d
docker compose -f mock-banks\docker-compose.yml up -d
```

The mock database's initialization scripts run automatically when its volume is first created. The main database is not initialized by the root Compose file.

# 2. Initialize the main database

The schema grants permissions to a PostgreSQL role named `elorion_app`, so create that login role first on a fresh local database. Connect as the administrator:

```powershell
docker compose exec postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

In the `psql` prompt, create the role and set its password interactively:

```sql
CREATE ROLE elorion_app LOGIN;
\password elorion_app
\q
```

Set `DB_USER=elorion_app` and the matching `DB_PASSWORD` in `backend/.env`. Then apply the schema and, if you want sample data, the seed:

```powershell
Get-Content backend\db\schema.sql | docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
Get-Content backend\db\seed.sql | docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

The seed is optional and is intended for a fresh local database. Do not run `reset.sql` on data you want to keep: it drops tables and their data. The committed schema currently lacks fields required for scheduled transfers; see [the known limitation](../features/operations/transfers.md#scheduled-transfers).

# 3. Start the API and frontend

In separate terminals:

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

Open the address printed by Vite. Its development proxy forwards `/api` requests to `http://localhost:3000`; if the backend port is changed, update the local proxy configuration too. The backend checks the main database connection on startup.

For sample-user limitations, see [demo data](demo-account.md).

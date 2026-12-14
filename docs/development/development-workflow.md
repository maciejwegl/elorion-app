# Development workflow

The frontend and backend have separate npm projects. Run commands from their respective directories.

## Frontend

```powershell
npm run dev
npm run build
npm run lint
```

## Backend

```powershell
npm run dev
npm run build
npm test
```

Backend tests use Vitest. `npm test` may run in watch mode; use `npm test -- --run` for a single run.

Keep environment files and secrets out of Git. Schema and seed changes should be checked against the API code and the setup instructions. When changing a data flow, important validation rule or feature status, update its documentation page as part of the same work.

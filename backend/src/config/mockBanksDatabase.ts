import "dotenv/config";
import { Pool } from "pg";

export const mockBanksPool = new Pool({
  host: process.env.MOCK_BANKS_DB_HOST,
  port: Number(process.env.MOCK_BANKS_DB_PORT ?? 5433),
  database: process.env.MOCK_BANKS_DB_NAME,
  user: process.env.MOCK_BANKS_DB_USER,
  password: process.env.MOCK_BANKS_DB_PASSWORD,
});

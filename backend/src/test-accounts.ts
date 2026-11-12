import { findAccountByUserId } from "./repositories/accounts.repository";
import { pool } from "./config/database";

async function testAccountsRepository() {
  try {
    const result = await pool.query("SELECT id FROM users LIMIT 1");

    if (result.rows.length === 0) {
      console.log("No users found in database");
      return;
    }

    const userId = result.rows[0].id;

    const accounts = await findAccountByUserId(userId);

    console.log("Accounts found:", accounts.length);
    console.log(accounts);
  } catch (error) {
    console.error("Repository test failed:", error);
  } finally {
    await pool.end();
  }
}

void testAccountsRepository();

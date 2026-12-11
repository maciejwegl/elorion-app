import app from "./app";
import { pool } from "./config/database";
import { startScheduledTransferWorker } from "./workers/scheduledTransfer.worker";

const PORT = Number(process.env.PORT ?? 3000);

async function startServer() {
  try {
    await pool.query(" SELECT 1");
    console.log("PostgreSQL connection established.");

    app.listen(PORT, () => {
      console.log(`ELorion API running on port ${PORT}.`);
    });

    startScheduledTransferWorker();
  } catch (error) {
    console.error("Failed to connect to PostgreSQL:", error);
    await pool.end();
    process.exit(1);
  }
}

void startServer();

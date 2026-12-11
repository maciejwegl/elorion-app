import {
  finalizeTransfer,
  findDueScheduledTransfers,
} from "../repositories/transfers.repository";
import { getToday } from "../utils/dateUtils";

const WORKER_INTERVAL_MS = 30_000;
const WORKER_BATCH_SIZE = 50;

let isRunning = false;

async function processScheduledTransfers(): Promise<void> {
  if (isRunning) {
    return;
  }

  isRunning = true;
  try {
    const transfers = await findDueScheduledTransfers(
      getToday(),
      WORKER_BATCH_SIZE,
    );
    for (const transfer of transfers) {
      try {
        await finalizeTransfer(transfer.id, transfer.user_id);

        console.info(`[Transfer Worker] Transfer ${transfer.id} completed`);
      } catch (error) {
        console.error(
          `[Transfers Worker] Failed to process transfer ${transfer.id}:`,
          error,
        );
      }
    }
  } catch (error) {
    console.error(
      "[Transfers Worker] failed to fetch scheduled transfers:",
      error,
    );
  } finally {
    isRunning = false;
  }
}

export function startScheduledTransferWorker(): void {
  console.info("[Transfers Worker] Started.");

  void processScheduledTransfers();

  setInterval(() => {
    void processScheduledTransfers();
  }, WORKER_INTERVAL_MS);
}

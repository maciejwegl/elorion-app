import { Router } from "express";
import { authenticateSession } from "../middleware/auth.middleware";
import {
  getRecentTransactions,
  getTransactions,
} from "../controllers/transactions.controller";

const transactionsRouter = Router();

transactionsRouter.get("/", authenticateSession, getTransactions);
transactionsRouter.get("/recent", authenticateSession, getRecentTransactions);

export default transactionsRouter;

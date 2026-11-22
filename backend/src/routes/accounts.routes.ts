import { getAccounts } from "../controllers/accounts.controller";
import { authenticateSession } from "../middleware/auth.middleware";
import { Router } from "express";

const accountsRouter = Router();

accountsRouter.get("/", authenticateSession, getAccounts);

export default accountsRouter;

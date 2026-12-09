import { Router } from "express";
import { authenticateSession } from "../middleware/auth.middleware";
import { createTransfer } from "../controllers/transfers.controller";

export const transfersRouter = Router();
transfersRouter.post("/", authenticateSession, createTransfer);

export default transfersRouter;

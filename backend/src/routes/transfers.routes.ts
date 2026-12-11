import { Router } from "express";
import { authenticateSession } from "../middleware/auth.middleware";
import {
  confirmTransferControl,
  createTransfer,
  verifyRecipient,
  verifyTransferOtpControl,
} from "../controllers/transfers.controller";

export const transfersRouter = Router();
transfersRouter.post("/verify-recipient", authenticateSession, verifyRecipient);
transfersRouter.post("/", authenticateSession, createTransfer);
transfersRouter.post(
  "/:transferId/confirm",
  authenticateSession,
  confirmTransferControl,
);
transfersRouter.post(
  "/:transferId/verify-otp",
  authenticateSession,
  verifyTransferOtpControl,
);

export default transfersRouter;

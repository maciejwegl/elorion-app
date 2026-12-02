import { Router } from "express";
import { authenticateSession } from "../middleware/auth.middleware";
import {
  getPayments,
  getUpcomingPayments,
} from "../controllers/payments.controller";

const paymentsRouter = Router();

paymentsRouter.get("/", authenticateSession, getPayments);
paymentsRouter.get("/upcoming", authenticateSession, getUpcomingPayments);

export default paymentsRouter;

import { Router } from "express";
import { authenticateSession } from "../middleware/auth.middleware";
import { getActiveLoans, getLoansOffer } from "../controllers/loans.controller";

const loansRouter = Router();

loansRouter.get("/active", authenticateSession, getActiveLoans);
loansRouter.get("/offers", authenticateSession, getLoansOffer);

export default loansRouter;

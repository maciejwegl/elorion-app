import { Router } from "express";
import { authenticateSession } from "../middleware/auth.middleware";
import { getCurrencyQuote } from "../controllers/currency.controller";

const currencyRouter = Router();
currencyRouter.get("/quote", authenticateSession, getCurrencyQuote);

export default currencyRouter;

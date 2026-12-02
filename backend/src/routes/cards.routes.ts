import { getCards } from "../controllers/cards.controller";
import { authenticateSession } from "../middleware/auth.middleware";
import { Router } from "express";

const cardsRouter = Router();

cardsRouter.get("/", authenticateSession, getCards);

export default cardsRouter;

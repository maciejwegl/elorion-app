import { Router } from "express";
import { authenticateSession } from "../middleware/auth.middleware";
import { getUserMe } from "../controllers/user.controller";

const userMeRouter = Router();

userMeRouter.get("/me", authenticateSession, getUserMe);

export default userMeRouter;

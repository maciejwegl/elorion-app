import { Router } from "express";
import {
  login,
  resendLoginOtp,
  verifyLoginOtp,
} from "../controllers/auth.controller";

const authRouter = Router();

authRouter.post("/login", login);
authRouter.post("/login/verify-otp", verifyLoginOtp);
authRouter.post("/login/resend-otp", resendLoginOtp);

export default authRouter;

import { Router } from "express";
import {
  login,
  resendLoginOtp,
  resendRegistrationOtp,
  register,
  verifyRegistrationOtp,
  verifyLoginOtp,
  completeRegistration,
} from "../controllers/auth.controller";

const authRouter = Router();

// Login
authRouter.post("/login", login);
authRouter.post("/login/verify-otp", verifyLoginOtp);
authRouter.post("/login/resend-otp", resendLoginOtp);

// Register
authRouter.post("/register", register);
authRouter.post("/register/verify-otp", verifyRegistrationOtp);
authRouter.post("/register/resend-otp", resendRegistrationOtp);
authRouter.post("/register/complete", completeRegistration);

export default authRouter;

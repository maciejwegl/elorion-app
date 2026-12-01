import express from "express";
import healthRouter from "./routes/health.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import accountsRouter from "./routes/accounts.routes";
import authRouter from "./routes/auth.routes";
import transactionsRouter from "./routes/transactions.routes";
import userMeRouter from "./routes/user.routes";

const app = express();

app.use(express.json());

// Health routes
app.use("/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userMeRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/accounts", accountsRouter);
// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

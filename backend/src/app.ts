import express from "express";
import healthRouter from "./routes/health.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import accountsRouter from "./routes/accounts.routes";
import authRouter from "./routes/auth.routes";

const app = express();

app.use(express.json());

// Health routes
app.use("/health", healthRouter);
app.use("/api/accounts", accountsRouter);
app.use("/api/auth", authRouter);
// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

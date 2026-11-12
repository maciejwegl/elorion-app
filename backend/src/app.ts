import express from "express";
import healthRouter from "./routes/health.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import accountsRouter from "./routes/accounts.routrs";

const app = express();

app.use(express.json());

// Health routes
app.use("/health", healthRouter);
app.use("/api/accounts", accountsRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

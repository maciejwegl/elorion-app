import express from "express";
import healthRouter from "./routes/health.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

const app = express();

app.use(express.json());

// Health routes
app.use("/health", healthRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

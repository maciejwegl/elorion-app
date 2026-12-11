import express from "express";
import healthRouter from "./routes/health.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import accountsRouter from "./routes/accounts.routes";
import authRouter from "./routes/auth.routes";
import transactionsRouter from "./routes/transactions.routes";
import userMeRouter from "./routes/user.routes";
import cardsRouter from "./routes/cards.routes";
import loansRouter from "./routes/loans.routes";
import paymentsRouter from "./routes/payments.routes";
import transfersRouter from "./routes/transfers.routes";
import currencyRouter from "./routes/currency.routes";

const app = express();

app.use(express.json());

// Health routes
app.use("/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userMeRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/accounts", accountsRouter);
app.use("/api/cards", cardsRouter);
app.use("/api/loans", loansRouter);
app.use("/api/currency", currencyRouter);
app.use("/api/transfers", transfersRouter);
// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

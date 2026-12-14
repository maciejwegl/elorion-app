# Transaction history

The history screen combines a filter panel, summary and transaction list. The frontend keeps the current query parameters in component state and calls `GET /api/transactions` through `useTransactions`. The session determines whose transactions the API returns.

## Filters, search and sorting

The screen supports account, income/expense, amount and date filters, plus text search and latest, oldest, highest or lowest sorting. Search input is debounced by 300 ms. Changing a filter, search or sort starts a new query without the previous cursor; reset returns the controls to their defaults.

Filtering, searching and sorting are done in the backend SQL, not just on the loaded page. Custom dates take precedence over the 14/30-day preset in the repository. Date filtering uses the user's timezone. Amount filters and amount sorts use the absolute amount.

The backend accepts `accountId`, `type`, `dateRange`, `dateFrom`, `dateTo`, `amountFrom`, `amountTo`, `search`, `sort`, `limit` and `cursor`. The default limit is 20 and the allowed range is 1–50. The account ID is the technical UUID, not the displayed account number.

## Loading and display

The response contains `transactions`, `summary`, `nextCursor`, `hasMore` and `fetchedAt`. The repository fetches one extra row to determine whether there is another page. TanStack Query stores pages in an infinite query, and an intersection observer near the end of the list requests the next page.

`TransactionsList` groups loaded rows by date on the frontend. `TransactionRow` toggles `TransactionDetails`; only one transaction ID is open at a time. Within each date group the component orders rows by operation time, even when the API's requested sort is different. That means the displayed order is not always a simple global amount or oldest-first order.

## Summary

The SQL summary is calculated over **all matching transactions**, before cursor pagination, not just the visible rows. It includes the signed sum labelled balance, income, absolute expenses, count, and largest and smallest absolute transaction amounts. This balance is a net transaction sum, not the current account balance.

The query can include multiple currencies, but the summary sums numeric amounts without conversion and the frontend formats them using the user's preferred currency. Keep that limitation in mind when reading totals across accounts.

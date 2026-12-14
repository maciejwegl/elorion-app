# Project overview

Elorion is a banking-style application built to explore how a frontend, API and database work together. It is still in development and uses local, simulated banking data.

## What is here

- **Authentication:** customer number and password login, device verification by SMS, and a multi-step registration form.
- **Dashboard:** accounts, cards, active loans, recent transactions, upcoming payments and quick actions.
- **Transaction history:** filters, search, sorting, a summary and cursor-based loading.
- **Transfers:** preparation and confirmation of internal and external transfers, with SMS verification for external transfers.
- **Loans:** offer and form screens and read-only loan endpoints. The application and execution flow is not complete.

## Current limits

The mock banks database only checks recipient details. An external transfer does not send money to another bank. SMS codes use a real third-party provider and need its configuration; currency quotes use an external API.

There is code for scheduling transfers and a worker, but the committed database schema is missing the required scheduling column and status. See [transfers](../features/operations/transfers.md) before trying this path.

Some navigation links and buttons lead to screens or actions that are not implemented yet, including parts of the loan flow and logout. Registration creates a user profile but does not automatically create a bank account. Treat the whole application and its data as a development demo, not a secure production service.

For the main pieces of the application, see [architecture](architecture.md).

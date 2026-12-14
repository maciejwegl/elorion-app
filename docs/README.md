# Documentation

This is a guide to how Elorion is currently put together. It describes the code in this repository, including places where a feature is only partly finished. It is not a production banking system.

## Project

- [Overview and current status](project/overview.md)
- [Architecture and data flow](project/architecture.md)
- [Technology stack](project/technology-stack.md)
- [Data model](database/data-model.md)

## Running locally

- [Installation](setup/installation.md)
- [Environment configuration](setup/environment-configuration.md)
- [Demo data](setup/demo-account.md)

## Features

- [Login](features/authentication/login.md)
- [Registration](features/authentication/registration.md)
- [Sessions and OTP](features/authentication/sessions-and-otp.md)
- [Dashboard home](features/dashboard/home.md)
- [Transaction history](features/transactions/transaction-history.md)
- [Transfers](features/operations/transfers.md)
- [Loans](features/operations/loans.md)

## Development

- [Development workflow](development/development-workflow.md)

When a flow or an important business rule changes, the relevant page should change with it. Status descriptions here refer to what the code currently does, not a promise that every path has been tested end to end.

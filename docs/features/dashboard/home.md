# Dashboard home

`HomeView` puts together five cards:

| Card | What it shows |
| --- | --- |
| `BalanceCard` | User accounts in a separate account slider |
| `ActionsCard` | Links to transfer, history and loan screens |
| `UpcomingCard` | Up to four active upcoming payments |
| `RecentCard` | Up to five recent transactions |
| `ProductsCard` | Cards and active loans in a product slider |

Accounts are shown in the account slider rather than as another product slide. The product card still reads accounts because card details can depend on the linked account's currency.

Each card uses hooks to load the data it needs. Account and user requests can be shared through TanStack Query's cache. The cards use loading and error states, and user locale, currency and timezone are used when formatting values.

The backend recent-transactions endpoint returns up to six entries; the home card displays up to five. Links to the full payments and products screens are present, but those routes are not currently defined in the router.

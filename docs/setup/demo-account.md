# Demo data

`backend/db/seed.sql` contains sample application data, including a user and banking products. `mock-banks/database/seed.sql` contains synthetic external recipients used for verification tests. The mock banks seed is loaded automatically only when its database volume is initialized for the first time.

There is no documented, verified shared demo password in this repository. Do not assume the seeded password hash has a known password. A local user can instead be created through registration, provided SMS delivery and the rest of the environment are configured. Registration creates a user profile, not a set of bank accounts or transactions.

New-device login and registration need a verified SMS flow. Avoid using real personal information when experimenting with this project, and do not publish local credentials or tokens.

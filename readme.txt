src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── layouts/
│       ├── AuthLayout.tsx
│       └── DashboardLayout.tsx
│
├── views/
│   ├── auth/
│   │   ├── LoginView.tsx
│   │   └── RegisterView.tsx
│   └── dashboard/
│       ├── HomeView.tsx
│       ├── TransactionsView.tsx
│       ├── PaymentsView.tsx
│       ├── ProductsView.tsx
│       ├── PersonalDataView.tsx
│       ├── SettingsView.tsx
│       └── operations/
│           ├── transfer/
│           │   ├── TransferView.tsx
│           │   └── steps/
│           └── loan/
│               ├── LoanView.tsx
│               └── steps/
│
├── components/
│   ├── shared/              # np. ogólne Button, FormField, Modal
│   └── dashboard/           # np. Sidebar, Header, BalanceCard
│
├── services/
├── types/
├── assets/
├── main.tsx
└── index.css
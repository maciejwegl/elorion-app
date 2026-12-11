CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id                 VARCHAR(100),
  customer_number             CHAR(8) NOT NULL UNIQUE 
                              CHECK (customer_number ~ '^[0-9]{8}$'),
  password_hash               TEXT NOT NULL,
  failed_login_attempts       INT NOT NULL DEFAULT 0 CHECK (failed_login_attempts >= 0),
  locked_until                TIMESTAMPTZ,
  last_login                  TIMESTAMPTZ,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (external_id)
  
);

CREATE TABLE registration_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_data     JSONB NOT NULL,
  kyc_status    VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                CHECK (kyc_status IN ('PENDING','VERIFIED','REJECTED')),
  expires_at    TIMESTAMPTZ NOT NULL,
  completed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE trusted_devices (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_token_hash  TEXT NOT NULL UNIQUE,
  user_agent         TEXT,
  trusted_until      TIMESTAMPTZ NOT NULL,
  last_used_at       TIMESTAMPTZ,
  revoked_at         TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE login_history (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID REFERENCES users(id) ON DELETE SET NULL,
  customer_number_attempted   VARCHAR(8),
  device_id                   UUID REFERENCES trusted_devices(id) ON DELETE SET NULL,
  ip_address                  INET,
  user_agent                  TEXT,
  result                      VARCHAR(20) NOT NULL
                              CHECK (result IN ('SUCCESS','BAD_PASSWORD','OTP_REQUIRED','OTP_FAILED','LOCKED')),
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sessions (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash                  TEXT NOT NULL UNIQUE,
  device_id                   UUID REFERENCES trusted_devices(id) ON DELETE SET NULL,
  ip_address                  INET,
  user_agent                  TEXT,
  expires_at                  TIMESTAMPTZ NOT NULL,
  last_activity               TIMESTAMPTZ,
  revoked_at                  TIMESTAMPTZ,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CHECK (expires_at > created_at)
);

CREATE INDEX sessions_user_id_idx
          ON sessions (user_id);

CREATE INDEX sessions_expires_at_idx
          ON sessions (expires_at);


CREATE TABLE user_profiles (
  user_id                     UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  customer_id                 VARCHAR(36) NOT NULL UNIQUE,
  update_status               VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CHECK (update_status IN ('PENDING', 'VERIFIED', 'REJECTED'))
);

CREATE TABLE user_personal (
  user_id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  first_name       VARCHAR(100) NOT NULL,
  middle_name      VARCHAR(100),
  last_name         VARCHAR(100) NOT NULL,
  date_of_birth    DATE NOT NULL,
  nationality      CHAR(2),
  national_id_type   VARCHAR(20),
  national_id_number VARCHAR(30),
  document_type    VARCHAR(30),
  document_number  VARCHAR(50),
  document_issue_date  DATE,
  document_valid_until DATE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (national_id_type, national_id_number),
  CHECK (national_id_type IS DISTINCT FROM 'PESEL' OR national_id_number ~ '^[0-9]{11}$')
);

CREATE TABLE user_contact (
  user_id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  email            VARCHAR(255) NOT NULL UNIQUE,
  phone            VARCHAR(30) NOT NULL,
  phone_verified_at TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_addresses (
  user_id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  street           VARCHAR(150) NOT NULL,
  building_number  VARCHAR(20) NOT NULL,
  apartment_number VARCHAR(20),
  postal_code      VARCHAR(20) NOT NULL,
  city             VARCHAR(100) NOT NULL,
  region           VARCHAR(100),
  country           CHAR(2) NOT NULL DEFAULT 'PL',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_consents (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  consent_type     VARCHAR(30) NOT NULL
                   CHECK (consent_type IN ('TERMS','PRIVACY','MARKETING')),
  accepted         BOOLEAN NOT NULL,
  version          VARCHAR(20) NOT NULL,
  accepted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, consent_type, version)
);

CREATE TABLE user_settings (
  user_id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  locale           VARCHAR(10) NOT NULL DEFAULT 'pl-PL',
  currency         CHAR(3) NOT NULL DEFAULT 'PLN',
  timezone         VARCHAR(50) NOT NULL DEFAULT 'Europe/Warsaw',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE accounts (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  external_id           VARCHAR(100),
  name                  VARCHAR(100) NOT NULL,
  product_type          VARCHAR(50) NOT NULL,
  identification_type   VARCHAR(30) NOT NULL,
  identification_value  VARCHAR(100) NOT NULL,
  currency              CHAR(3) NOT NULL DEFAULT 'PLN',
  balance               NUMERIC(19,4) NOT NULL DEFAULT 0,
  interest_rate         NUMERIC(8,4) NOT NULL DEFAULT 0,
  status                VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'BLOCKED', 'CLOSED')),
  is_primary            BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, external_id),
  UNIQUE (identification_type, identification_value),
  UNIQUE (id, user_id)
);

CREATE UNIQUE INDEX accounts_one_primary_per_user_idx
                ON accounts (user_id) 
              WHERE is_primary = TRUE;

CREATE INDEX accounts_user_id_idx
          ON accounts (user_id);

CREATE TABLE cards (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id         VARCHAR(100),
  user_id             UUID NOT NULL,
  linked_account_id   UUID NOT NULL,
  name                VARCHAR(100),
  product_type        VARCHAR(50),
  design_id           TEXT,
  network             TEXT NOT NULL,
  last_four_digits    CHAR(4) NOT NULL CHECK (last_four_digits ~ '^[0-9]{4}$'),
  expiry_date         CHAR(7) NOT NULL CHECK (expiry_date ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  credit_limit        NUMERIC(19,4),
  available_credit    NUMERIC(19,4),
  status              VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'BLOCKED', 'EXPIRED', 'CLOSED')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, external_id),
  UNIQUE (id, user_id),

  FOREIGN KEY (linked_account_id, user_id)
  REFERENCES accounts(id, user_id)
  ON DELETE RESTRICT,

  CHECK (credit_limit IS NULL OR credit_limit >= 0),
  CHECK (available_credit IS NULL OR available_credit >= 0)

);


CREATE TABLE card_secure_data (
  card_id             UUID PRIMARY KEY REFERENCES cards(id) ON DELETE CASCADE,
  pan_encrypted       BYTEA NOT NULL,
  encryption_iv       BYTEA NOT NULL,
  encryption_auth_tag BYTEA NOT NULL,
  key_version         VARCHAR(30) NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (encryption_iv)
);

CREATE TABLE loan_offers (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id               VARCHAR(100),
  user_id                   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name                      VARCHAR(100) NOT NULL,
  min_amount                NUMERIC(19,4) NOT NULL,
  max_amount                NUMERIC(19,4) NOT NULL,
  min_installments          INT NOT NULL,
  max_installments          INT NOT NULL,
  fixed_interest_rate       NUMERIC(8,4) NOT NULL,
  variable_interest_rate    NUMERIC(8,4) NOT NULL,
  variable_interest_margin  NUMERIC(8,4) NOT NULL,
  fixed_interest_margin     NUMERIC(8,4) NOT NULL,
  currency                  CHAR(3) NOT NULL DEFAULT 'PLN',
  reference_rate_indicator  VARCHAR(30),
  rate_revision_months      INT NOT NULL,
  fixed_commission_type     TEXT NOT NULL,
  fixed_commission_value    NUMERIC(19,2) NOT NULL,
  variable_commission_type  TEXT NOT NULL,
  variable_commission_value NUMERIC(19,2) NOT NULL,
  apr                       NUMERIC(8,4),
  status                    VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'   CHECK (status IN ('ACTIVE', 'INACTIVE')),
  valid_until               TIMESTAMPTZ,
  last_calculated_at        TIMESTAMPTZ,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, external_id),
  UNIQUE (id, user_id),

  CHECK (min_amount > 0),
  CHECK (max_amount >= min_amount),
  CHECK (min_installments > 0),
  CHECK (max_installments >= min_installments)
);

CREATE TABLE loan_offer_commissions (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_offer_id             UUID NOT NULL REFERENCES loan_offers(id) ON DELETE CASCADE,
  commission_type           VARCHAR(20) NOT NULL CHECK (commission_type IN ('FIXED', 'VARIABLE')),
  calculation_type          VARCHAR(20) NOT NULL CHECK (calculation_type IN ('FIXED', 'PERCENTAGE')),
  value                     NUMERIC(19,4) NOT NULL CHECK (value >= 0),
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (loan_offer_id, commission_type)
);

CREATE TABLE reference_rates (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  indicator                 VARCHAR(30) NOT NULL,
  name                      VARCHAR(100) NOT NULL,
  value                     NUMERIC(8,4) NOT NULL,
  updated_at                DATE NOT NULL,
  source                    VARCHAR(100) NOT NULL,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (indicator, updated_at, source)
);

CREATE INDEX reference_rates_indicator_date_idx
          ON reference_rates (indicator, updated_at DESC);

CREATE TABLE loans (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id               VARCHAR(100),
  user_id                   UUID NOT NULL,
  repayment_account_id      UUID NOT NULL,
  product_type                VARCHAR(50) NOT NULL,
  name                      VARCHAR(100) NOT NULL,
  principal                 NUMERIC(19,4) NOT NULL,
  currency                  CHAR(3) NOT NULL DEFAULT 'PLN',
  purpose                   VARCHAR(255),
  interest_type             VARCHAR(20) NOT NULL CHECK (interest_type IN ('FIXED', 'VARIABLE')),
  reference_rate_indicator  VARCHAR(30),
  reference_rate_value      NUMERIC(8,4),
  reference_rate_updated_at DATE,
  reference_rate_name       VARCHAR(100),
  reference_rate_source     VARCHAR(100),
  variable_interest_margin  NUMERIC(8,4),
  interest_rate             NUMERIC(8,4) NOT NULL,
  rate_revision_months      INT,
  installments              SMALLINT NOT NULL,
  monthly_payment           NUMERIC(19,4) NOT NULL,
  repayment_day             SMALLINT NOT NULL CHECK (repayment_day IN (1, 10, 15, 25)),
  next_payment_date         DATE,
  status                    VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAID', 'CANCELLED')),
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, external_id),
  UNIQUE (id, user_id),

  FOREIGN KEY (repayment_account_id, user_id)
  REFERENCES accounts(id, user_id)
  ON DELETE RESTRICT,

  CHECK (principal > 0),
  CHECK (installments > 0),
  CHECK (monthly_payment >= 0)

);

CREATE INDEX loan_user_id_idx
          ON loans (user_id);

CREATE TABLE loan_installments (
  loan_id                     UUID NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
  installment_number          SMALLINT NOT NULL,
  due_date                    DATE NOT NULL,
  days                        SMALLINT NOT NULL,
  payment                     NUMERIC(19,8) NOT NULL,
  principal_payment           NUMERIC(19,8) NOT NULL,
  interest_payment            NUMERIC(19,8) NOT NULL,
  remaining_principal         NUMERIC(19,8) NOT NULL,
  status                      VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'OVERDUE')),
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  PRIMARY KEY (loan_id, installment_number),

  CHECK (installment_number > 0),
  CHECK (days > 0),
  CHECK (payment >= 0),
  CHECK (principal_payment >= 0),
  CHECK (interest_payment >= 0),
  CHECK (remaining_principal >= 0)
);

CREATE INDEX loan_installments_due_date_idx
          ON loan_installments (due_date);

CREATE TABLE categories (
  id    TEXT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE recurring_payments (
   id                         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status                      VARCHAR(20) NOT NULL DEFAULT 'active',
  title                       VARCHAR(150) NOT NULL,
  type                        VARCHAR(50) NOT NULL,
  
  sender_name                 VARCHAR(150) NOT NULL,
  sender_account_number       VARCHAR(34) NOT NULL,
  
  recipient_name              VARCHAR(150) NOT NULL,
  recipient_account_number    VARCHAR(34) NOT NULL,
  
  account_id                  VARCHAR(100) NOT NULL,
  
  product_id                  VARCHAR(100),
  product_name                VARCHAR(150),
  product_type                VARCHAR(50),

  category_id                 VARCHAR(100),
  category_name               VARCHAR(100),
  amount                      NUMERIC(19,4) NOT NULL,
  currency                    CHAR(3) NOT NULL DEFAULT 'PLN',
  frequency                   VARCHAR(30) NOT NULL,
  start_date                  DATE NOT NULL,
  next_payment_date           DATE NOT NULL,
  end_date                    DATE,
  last_execution              DATE,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  FOREIGN KEY (user_id, account_id)
      REFERENCES accounts(user_id, external_id)
      ON DELETE RESTRICT,

  CHECK (amount > 0),
  CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX recurring_payments_user_id_idx
    ON recurring_payments (user_id);

CREATE INDEX recurring_payments_next_payment_date_idx
    ON recurring_payments (next_payment_date)
    WHERE status = 'active';


CREATE TABLE transactions (
  id                             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id                    VARCHAR(100),
  user_id                        UUID NOT NULL,
  account_id                     UUID NOT NULL,
  card_id                        UUID,
  loan_id                        UUID,
  sender_name                    VARCHAR(150) NOT NULL,
  sender_account_number          VARCHAR(34) NOT NULL,
  recipient_name                 VARCHAR(150) NOT NULL,
  recipient_account_number       VARCHAR(34) NOT NULL,
  title                          VARCHAR(150) NOT NULL,
  type                           VARCHAR(30) NOT NULL,
  account_name                   VARCHAR(100) NOT NULL,
  product_id                     VARCHAR(100),
  product_name                   VARCHAR(150),
  product_type                   VARCHAR(50),
  category_id                    TEXT REFERENCES categories(id) ON DELETE SET NULL,
  category_name                  VARCHAR(100),
  amount                         NUMERIC(19,4) NOT NULL,
  currency                       CHAR(3) NOT NULL DEFAULT 'PLN',
  date                           TIMESTAMPTZ NOT NULL,
  transfer_id UUID,
  exchange_rate                  NUMERIC(19,8),
  original_amount                NUMERIC(19,4),
  original_currency              CHAR(3),
  created_at                     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, external_id),

  FOREIGN KEY (account_id, user_id)
  REFERENCES accounts(id, user_id)
  ON DELETE RESTRICT,

  FOREIGN KEY (card_id, user_id)
  REFERENCES cards(id, user_id)
  ON DELETE RESTRICT,

  FOREIGN KEY (loan_id, user_id)
  REFERENCES loans(id, user_id)
  ON DELETE RESTRICT,

  CHECK (num_nonnulls(card_id, loan_id) <= 1),

  CHECK (
      (original_amount IS NULL AND original_currency IS NULL)
      OR
      (original_amount IS NOT NULL AND original_currency IS NOT NULL)
  ),

  CHECK (exchange_rate IS NULL OR exchange_rate > 0)
);

CREATE INDEX transactions_user_date_idx
          ON transactions (user_id, date DESC);

CREATE INDEX transactions_account_date_idx
          ON transactions (account_id, date DESC);

CREATE INDEX transactions_transfer_id_idx
          ON transactions (transfer_id)
       WHERE transfer_id IS NOT NULL;



CREATE TABLE exchange_rates (
  currency        CHAR(3) PRIMARY KEY,
  rate_to_pln     NUMERIC(19,8) NOT NULL,
  effective_date  DATE NOT NULL,
  source          TEXT NOT NULL DEFAULT 'NBP-A',
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);


CREATE TABLE pending_operations (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type           VARCHAR(30) NOT NULL CHECK (
                 type IN ('EXTERNAL_TRANSFER', 'INTERNAL_TRANSFER', 'LOAN')),
  payload        JSONB NOT NULL,
  payload_hash   CHAR(64) NOT NULL,                   -- SHA-256 parametrów powiązanych z OTP
  status         VARCHAR(30) NOT NULL DEFAULT 'PENDING_AUTHORIZATION'
                 CHECK (status IN ('PENDING_AUTHORIZATION','COMPLETED','REJECTED','EXPIRED')),
  expires_at     TIMESTAMPTZ NOT NULL,
  completed_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE otp_challenges (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purpose               VARCHAR(30) NOT NULL
                        CHECK (purpose IN ('REGISTRATION','LOGIN_NEW_DEVICE','EXTERNAL_TRANSFER',
                                           'LOAN','PASSWORD_CHANGE','SECURITY_CHANGE','PHONE_CHANGE')),
  user_id               UUID REFERENCES users(id) ON DELETE CASCADE,
  registration_id       UUID REFERENCES registration_requests(id) ON DELETE CASCADE,
  pending_operation_id  UUID REFERENCES pending_operations(id) ON DELETE CASCADE,
  phone                 VARCHAR(30) NOT NULL,
  code_hash             TEXT NOT NULL,                -- nigdy sam kod
  status                VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                        CHECK (status IN ('PENDING','VERIFIED','EXPIRED','FAILED')),
  attempts              SMALLINT NOT NULL DEFAULT 0,
  max_attempts          SMALLINT NOT NULL DEFAULT 3,
  resend_count          SMALLINT NOT NULL DEFAULT 0,
  last_sent_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at            TIMESTAMPTZ NOT NULL,
  consumed_at           TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CHECK (num_nonnulls(user_id, registration_id) = 1),
  CHECK (purpose NOT IN ('EXTERNAL_TRANSFER','LOAN') OR pending_operation_id IS NOT NULL)
);
CREATE INDEX otp_challenges_user_idx ON otp_challenges (user_id, purpose, created_at DESC);

-- =====================================================
-- APPLICATION ROLE PERMISSIONS
-- =====================================================

-- Allow the application role to access the public schema.
GRANT USAGE ON SCHEMA public TO elorion_app;


-- -----------------------------------------------------
-- Read access to banking and product data
-- -----------------------------------------------------

GRANT SELECT ON
    public.accounts,
    public.cards,
    public.loan_installments,
    public.loan_offer_commissions,
    public.loan_offers,
    public.loans,
    public.recurring_payments,
    public.reference_rates,
    public.transactions
TO elorion_app;


-- -----------------------------------------------------
-- Accounts
-- -----------------------------------------------------

-- The application can update only the account balance.
GRANT UPDATE (balance)
ON public.accounts
TO elorion_app;


-- -----------------------------------------------------
-- Transactions
-- -----------------------------------------------------

GRANT INSERT
ON public.transactions
TO elorion_app;


-- -----------------------------------------------------
-- Pending operations
-- -----------------------------------------------------

-- Required for transfers and loan applications.
GRANT SELECT, INSERT, UPDATE
ON public.pending_operations
TO elorion_app;


-- -----------------------------------------------------
-- User data
-- -----------------------------------------------------

GRANT SELECT, INSERT ON
    public.user_personal,
    public.user_contact,
    public.user_settings,
    public.sessions
TO elorion_app;

GRANT INSERT ON
    public.user_profiles,
    public.user_addresses,
    public.user_consents
TO elorion_app;


-- -----------------------------------------------------
-- Authentication and security
-- -----------------------------------------------------

GRANT SELECT, INSERT, UPDATE ON
    public.users,
    public.registration_requests,
    public.otp_challenges,
    public.trusted_devices
TO elorion_app;
-- =====================================================
-- MOCK BANKS DATABASE
-- Database schema
-- PostgreSQL 17
-- =====================================================

-- -----------------------------------------------------
-- 1. Banks
-- -----------------------------------------------------

CREATE TABLE mock_banks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    bank_code VARCHAR(8) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT mock_banks_bank_code_format
        CHECK (bank_code ~ '^[0-9]{8}$')
);


-- 2. Bank accounts
-- -----------------------------------------------------

CREATE TABLE mock_bank_accounts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    bank_id BIGINT NOT NULL
        REFERENCES mock_banks(id),

    account_number VARCHAR(28) NOT NULL UNIQUE,

    holder_name VARCHAR(150) NOT NULL,

    -- Value simulate CLOSE_MATCH.
    close_match_test_name VARCHAR(150),

    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT mock_bank_accounts_status
        CHECK (status IN ('ACTIVE', 'INACTIVE')),

    CONSTRAINT mock_bank_accounts_iban_format
        CHECK (account_number ~ '^PL[0-9]{26}$')
);



-- 3. Indexes
-- -----------------------------------------------------

CREATE INDEX idx_mock_bank_accounts_bank_id
    ON mock_bank_accounts(bank_id);



-- 4. Table descriptions
-- -----------------------------------------------------

COMMENT ON TABLE mock_banks IS
    'Test banks used by the Elorion mock banking environment.';

COMMENT ON TABLE mock_bank_accounts IS
    'Synthetic bank accounts used to simulate recipient verification.';

COMMENT ON COLUMN mock_bank_accounts.close_match_test_name IS
    'Deterministic test input that produces CLOSE_MATCH. Not an actual account holder alias.';

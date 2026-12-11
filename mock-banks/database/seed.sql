-- =====================================================
-- MOCK BANKS DATABASE
-- Test data
-- =====================================================


-- 1. Mock banks
-- -----------------------------------------------------

INSERT INTO mock_banks (name, bank_code)
VALUES
    ('Mock Bank Alpha', '99990001'),
    ('Mock Bank Beta', '99990002');



-- 2. Mock bank accounts
-- -----------------------------------------------------

-- MOCK BANK ALPHA

INSERT INTO mock_bank_accounts (
    bank_id,
    account_number,
    holder_name,
    close_match_test_name,
    status
)
SELECT
    b.id,
    a.account_number,
    a.holder_name,
    a.close_match_test_name,
    a.status
FROM mock_banks b
CROSS JOIN (
    VALUES
        (
            'PL92999900010000000000000001',
            'Jan Kowalski',
            NULL::VARCHAR(150),
            'ACTIVE'
        ),
        (
            'PL65999900010000000000000002',
            'Anna Nowak',
            'Anna Nowak-Kowalska',
            'ACTIVE'
        ),
        (
            'PL38999900010000000000000003',
            'Piotr Wiśniewski',
            NULL::VARCHAR(150),
            'INACTIVE'
        )
) AS a(
    account_number,
    holder_name,
    close_match_test_name,
    status
)
WHERE b.bank_code = '99990001';


-- MOCK BANK BETA

INSERT INTO mock_bank_accounts (
    bank_id,
    account_number,
    holder_name,
    close_match_test_name,
    status
)
SELECT
    b.id,
    a.account_number,
    a.holder_name,
    a.close_match_test_name,
    a.status
FROM mock_banks b
CROSS JOIN (
    VALUES
        (
            'PL67999900020000000000000001',
            'Maria Zielińska',
            NULL::VARCHAR(150),
            'ACTIVE'
        ),
        (
            'PL40999900020000000000000002',
            'Tomasz Lewandowski',
            'Tomasz Lewandowski-Kowalski',
            'ACTIVE'
        ),
        (
            'PL13999900020000000000000003',
            'Katarzyna Wójcik',
            NULL::VARCHAR(150),
            'INACTIVE'
        )
) AS a(
    account_number,
    holder_name,
    close_match_test_name,
    status
)
WHERE b.bank_code = '99990002';
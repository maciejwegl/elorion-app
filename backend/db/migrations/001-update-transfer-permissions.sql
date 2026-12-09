BEGIN;

-- =====================================================
-- 1. PENDING OPERATIONS
-- =====================================================

-- Allow internal and external transfers as operation types.
ALTER TABLE public.pending_operations
DROP CONSTRAINT IF EXISTS pending_operations_type_check;

ALTER TABLE public.pending_operations
ADD CONSTRAINT pending_operations_type_check
CHECK (
    type IN (
        'EXTERNAL_TRANSFER',
        'INTERNAL_TRANSFER',
        'LOAN'
    )
);


-- =====================================================
-- 2. ADDITIONAL READ PERMISSIONS
-- =====================================================

GRANT SELECT ON
    public.cards,
    public.loan_installments,
    public.loan_offer_commissions,
    public.loan_offers,
    public.loans,
    public.recurring_payments,
    public.reference_rates
TO elorion_app;


-- =====================================================
-- 3. ACCOUNT BALANCE
-- =====================================================

GRANT UPDATE (balance)
ON public.accounts
TO elorion_app;


-- =====================================================
-- 4. TRANSACTIONS
-- =====================================================

GRANT INSERT
ON public.transactions
TO elorion_app;


-- =====================================================
-- 5. PENDING OPERATIONS
-- =====================================================

GRANT SELECT, INSERT, UPDATE
ON public.pending_operations
TO elorion_app;


COMMIT;
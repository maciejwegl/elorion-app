-- Uruchom po schema.sql. Dane użytkownika "mk" z dataStructure.txt.
--
-- Dane logowania testowego:
--   numer klienta: 48271936
--   hasło:         Elorion!Test#2026   (Argon2id)
--   telefon OTP:   +48 607 234 455     (MockSmsProvider loguje kod w konsoli backendu)



BEGIN;

INSERT INTO users (id, external_id, customer_number, password_hash, last_login, created_at) VALUES
  ('11111111-1111-1111-1111-111111111111', '1', '48271936',
   '$argon2id$v=19$m=19456,t=2,p=1$ywlHlKSlI/grcgS4yNycfA$oX5Qqg9zlLgxxFZY8gltQ2MEzY74hwvsChYp6c0Y/Ks',
   '2026-09-05T08:15:00Z', '2018-03-20T10:00:00Z');

INSERT INTO user_profiles (user_id, customer_id, update_status, created_at, last_updated_at) VALUES
  ('11111111-1111-1111-1111-111111111111', 'CUST-10001', 'VERIFIED',
   '2018-03-20T10:00:00Z', '2026-10-23T19:49:40.262Z');

INSERT INTO user_personal (user_id, first_name, middle_name, last_name, date_of_birth, nationality,
                           national_id_type, national_id_number,
                           document_type, document_number, document_issue_date, document_valid_until) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Marek', 'Piotr', 'Kleidman', '1990-11-17', 'PL',
   'PESEL', '90111723453',
   'ID_CARD', 'ABC123456', '2021-06-15', '2031-06-15');

INSERT INTO user_consents (user_id, consent_type, accepted, version, accepted_at) VALUES
  ('11111111-1111-1111-1111-111111111111', 'TERMS',     true,  'v1', '2018-03-20T10:00:00Z'),
  ('11111111-1111-1111-1111-111111111111', 'PRIVACY',   true,  'v1', '2018-03-20T10:00:00Z'),
  ('11111111-1111-1111-1111-111111111111', 'MARKETING', false, 'v1', '2018-03-20T10:00:00Z');

INSERT INTO user_contact (user_id, email, phone) VALUES
  ('11111111-1111-1111-1111-111111111111', 'marek.kleidman@gmail.com', '+48 607 234 455');

-- street zostaje taki jak w mocku (z numerem domu); building_number jest wymagany przez schemat.
INSERT INTO user_addresses (user_id, street, building_number, postal_code, city, region, country) VALUES
  ('11111111-1111-1111-1111-111111111111', 'ul. Marszałkowska 10', '10', '00-590',
   'Warsaw', 'Mazowieckie', 'PL');

INSERT INTO user_settings (user_id, locale, currency, timezone) VALUES
  ('11111111-1111-1111-1111-111111111111', 'pl-PL', 'PLN', 'Europe/Warsaw');

-- Numery kont bez spacji; spacje dodaje formatter we froncie.
INSERT INTO accounts (id, user_id, external_id, name, product_type, identification_type,
                      identification_value, currency, balance, interest_rate, status, is_primary) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'primary-account',
   'Primary PLN Account', 'personal-current', 'iban', 'PL7410287057184030391474231002',
   'PLN', 29700.49, 1.2, 'ACTIVE', true),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'eur-account',
   'EUR Savings Account', 'savings', 'iban', 'PL81109011223456789012345678',
   'EUR', 6641.45, 0.8, 'ACTIVE', false),
  ('aaaaaaaa-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'credit-card-account',
   'Elorion Credit Card Account', 'credit-card-account', 'iban', 'PL1110287057184030391474990101',
   'PLN', 2240.50, 18.5, 'ACTIVE', false),
  ('aaaaaaaa-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'usd-account',
   'USD Currency Account', 'foreign-currency', 'iban', 'PL4810287057184030391474551003',
   'USD', 1120.50, 0, 'ACTIVE', false);

INSERT INTO cards (id, external_id, user_id, linked_account_id, name, product_type, design_id, network,
                   last_four_digits, expiry_date, credit_limit, available_credit, status) VALUES
  ('cccccccc-0000-0000-0000-000000000001', 'debit-card', '11111111-1111-1111-1111-111111111111',
   'aaaaaaaa-0000-0000-0000-000000000001', 'EuroBiznes Debit Card', 'debit-card',
   'forest-green', 'visa', '4821', '2029-06', NULL, NULL, 'ACTIVE'),
  ('cccccccc-0000-0000-0000-000000000002', 'credit-card', '11111111-1111-1111-1111-111111111111',
   'aaaaaaaa-0000-0000-0000-000000000003', 'EuroBiznes Credit Card', 'credit-card',
   'space-blue', 'mastercard', '7316', '2028-11', 12000, 8740.50, 'ACTIVE');

-- Symulowana zewnętrzna usługa kart: pełne numery zaszyfrowane AES-256-GCM.
-- Klucz (CARD_DATA_KEY, 32 bajty hex) jest w backend/.env, którego nie ma w repozytorium.
INSERT INTO card_secure_data (card_id, pan_encrypted, encryption_iv, encryption_auth_tag, key_version) VALUES
  ('cccccccc-0000-0000-0000-000000000001',
   '\xe68162ca187f6d9fc758223d22426c74', '\x122c28738334a203b7e140c8',
   '\x323fe497cc18843fcefcd5be3fa8abd6', 'dev-v1'),
  ('cccccccc-0000-0000-0000-000000000002',
   '\xc0c3b3b71500f3d3c47165fcd81473a3', '\x3f12295d00ef89edef2836d3',
   '\x3496ef2d7ab71918e1c9557d9e68112c', 'dev-v1');

INSERT INTO reference_rates (indicator, name, value, updated_at, source) VALUES
  ('ref', 'Stopa referencyjna NBP', 3.75, '2026-03-05', 'NBP');

-- name i fixed_interest_margin nie występują w mocku; wartości uzupełnione na potrzeby schematu.
INSERT INTO loan_offers (
  id, external_id, user_id, name, min_amount, max_amount, min_installments, max_installments,
  fixed_interest_rate, variable_interest_rate, variable_interest_margin, fixed_interest_margin,
  currency, reference_rate_indicator, rate_revision_months,
  fixed_commission_type, fixed_commission_value, variable_commission_type, variable_commission_value,
  apr, status, valid_until, last_calculated_at
) VALUES (
  'dddddddd-0000-0000-0000-000000000001', 'offer-1', '11111111-1111-1111-1111-111111111111',
  'Elorion Cash Loan', 1000, 20000, 6, 60,
  11.99, 9.49, 3, 0,
  'PLN', 'ref', 6,
  'fixed', 0, 'percentage', 2,
  14.25, 'ACTIVE', '2026-12-31T23:59:59Z', '2026-09-01T00:00:00Z'
);

INSERT INTO loan_offer_commissions (loan_offer_id, commission_type, calculation_type, value) VALUES
  ('dddddddd-0000-0000-0000-000000000001', 'FIXED', 'FIXED', 0),
  ('dddddddd-0000-0000-0000-000000000001', 'VARIABLE', 'PERCENTAGE', 2);

INSERT INTO loans (
  id, external_id, user_id, repayment_account_id, product_type, name, principal, currency, purpose,
  interest_type, reference_rate_indicator, reference_rate_value, reference_rate_updated_at,
  reference_rate_name, reference_rate_source, variable_interest_margin, interest_rate,
  rate_revision_months, installments, monthly_payment, repayment_day, next_payment_date,
  status, created_at
) VALUES
  ('bbbbbbbb-0000-0000-0000-000000000001', 'cash-loan-001', '11111111-1111-1111-1111-111111111111',
   'aaaaaaaa-0000-0000-0000-000000000001', 'cash-loan', 'Elorion Flex', 15000, 'PLN', 'personal',
   'VARIABLE', 'ref', 8.19, '2026-09-01', NULL, NULL, 2.8, 10.99,
   6, 36, 542.18, 15, '2026-10-15', 'ACTIVE', '2026-01-15T00:00:00Z'),
  ('bbbbbbbb-0000-0000-0000-000000000002', '9a885493-4c3f-4f8f-836a-559884bf703c',
   '11111111-1111-1111-1111-111111111111',
   'aaaaaaaa-0000-0000-0000-000000000001', 'car-loan', 'Elorion Drive', 5000, 'PLN', 'vehicle',
   'VARIABLE', 'ref', 3.75, '2026-03-05', 'Stopa referencyjna NBP', 'NBP', 3, 6.75,
   6, 25, 214.45218828637354, 10, '2026-11-10', 'ACTIVE', '2026-10-23T16:53:24.756Z');

-- Harmonogram Elorion Drive (Elorion Flex nie ma harmonogramu w danych źródłowych).
INSERT INTO loan_installments (loan_id, installment_number, due_date, days, payment,
                               principal_payment, interest_payment, remaining_principal)
SELECT 'bbbbbbbb-0000-0000-0000-000000000002'::uuid, n, d::date, days, pay, princ, intr, rem
FROM (VALUES
  (1,  '2026-11-10', 18, 214.45218828637354, 197.80835266993518, 16.64383561643836,  4802.191647330064),
  (2,  '2026-12-10', 30, 214.45218828637354, 187.80989216077523, 26.642296125598303, 4614.381755169289),
  (3,  '2027-01-10', 31, 214.45218828637354, 187.99850658036877, 26.45368170600476,  4426.383248588921),
  (4,  '2027-02-10', 31, 214.45218828637354, 189.07627884069595, 25.375909445677582, 4237.306969748225),
  (5,  '2027-03-10', 28, 214.45218828637354, 192.5110645252115,  21.941123761162046, 4044.7959052230135),
  (6,  '2027-04-10', 31, 214.45218828637354, 191.26387203519778, 23.18831625117577,  3853.5320331878156),
  (7,  '2027-05-10', 30, 214.45218828637354, 193.07300371868772, 21.379184567685826, 3660.459029469128),
  (8,  '2027-06-10', 31, 214.45218828637354, 193.4672279598964,  20.984960326477125, 3466.9918015092317),
  (9,  '2027-07-10', 30, 214.45218828637354, 195.21750774375383, 19.23468054261971,  3271.774293765478),
  (10, '2027-08-10', 31, 214.45218828637354, 195.69550962964954, 18.75667865672401,  3076.0787841358283),
  (11, '2027-09-10', 31, 214.45218828637354, 196.81740785951266, 17.634780426860882, 2879.261376276316),
  (12, '2027-10-10', 30, 214.45218828637354, 198.4782039385392,  15.973984347834355, 2680.7831723377767),
  (13, '2027-11-10', 31, 214.45218828637354, 199.08358886687546, 15.368599419498077, 2481.6995834709014),
  (14, '2027-12-10', 30, 214.45218828637354, 200.6838549808158,  13.768333305557741, 2281.0157284900856),
  (15, '2028-01-10', 31, 214.45218828637354, 201.3754063360571,  13.076781950316452, 2079.6403221540286),
  (16, '2028-02-10', 31, 214.45218828637354, 202.52986671347682, 11.922321572896726, 1877.1104554405517),
  (17, '2028-03-10', 29, 214.45218828637354, 204.385219200004,   10.066969086369536, 1672.7252362405477),
  (18, '2028-04-10', 31, 214.45218828637354, 204.86266073340548, 9.589527552968072,  1467.8625755071423),
  (19, '2028-05-10', 30, 214.45218828637354, 206.30856714828596, 8.143621138087571,  1261.5540083588564),
  (20, '2028-06-10', 31, 214.45218828637354, 207.21985469050804, 7.2323335958655,    1054.3341536683483),
  (21, '2028-07-10', 30, 214.45218828637354, 208.602800173556,   5.849388112817549,  845.7313534947923),
  (22, '2028-08-10', 31, 214.45218828637354, 209.60371470503696, 4.848473581336584,  636.1276387897553),
  (23, '2028-09-10', 31, 214.45218828637354, 210.80534695988706, 3.6468413264864745, 425.3222918298683),
  (24, '2028-10-10', 30, 214.45218828637354, 212.0925235166325,  2.35966476974105,   213.22976831323578),
  (25, '2028-11-10', 31, 214.452188286374,   213.22976831323578, 1.222419973138208,  0)
) AS t(n, d, days, pay, princ, intr, rem);

INSERT INTO categories (id, name) VALUES
  ('salary', 'Salary'),
  ('loan', 'Loan'),
  ('subscription', 'Subscriptions'),
  ('housing', 'Housing');

-- account_id to external_id konta (schemat: FOREIGN KEY (user_id, account_id) -> accounts(user_id, external_id)).
INSERT INTO recurring_payments (
  id, user_id, status, title, type, sender_name, sender_account_number,
  recipient_name, recipient_account_number, account_id,
  product_id, product_name, product_type, category_id, category_name,
  amount, currency, frequency, start_date, next_payment_date, end_date, last_execution
) VALUES
  ('eeeeeeee-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'active',
   'Netflix subscription', 'recurring-payment', 'Marek Kleidman', 'PL7410287057184030391474231002',
   'Netflix', 'PL9420302030000011223344556677', 'primary-account',
   'debit-card', 'EuroBiznes Debit Card', 'card', 'subscription', 'Subscriptions',
   55, 'PLN', 'monthly', '2026-09-15', '2026-09-15', NULL, NULL),
  ('eeeeeeee-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'active',
   'Monthly rent transfer', 'recurring-payment', 'Marek Kleidman', 'PL7410287057184030391474231002',
   'Katarzyna Kowalska', 'PL81109011223456789012345678', 'primary-account',
   'primary-account', 'Primary PLN Account', 'account', 'housing', 'Housing',
   2800, 'PLN', 'monthly', '2026-09-20', '2026-09-20', NULL, NULL);

-- loan_id = NULL: w danych źródłowych product.id wypłaty wskazywał na nieistniejącą pożyczkę.
INSERT INTO transactions (
  external_id, user_id, account_id, loan_id, sender_name, sender_account_number,
  recipient_name, recipient_account_number, title, type, account_name,
  product_id, product_name, product_type, category_id, category_name, amount, currency, date
) VALUES
  ('C992624614122365', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', NULL,
   'ACME Sp. z o.o.', 'PL3012409002350000453053451934',
   'Marek Kleidman', 'PL7410287057184030391474231002', 'September salary', 'incoming-transfer',
   'Primary PLN Account', 'primary-account', 'Primary PLN Account', 'account',
   'salary', 'Salary', 8450, 'PLN', '2026-09-01T07:30:00Z'),
  ('1792784980262184', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000003', NULL,
   'Elorion', NULL,
   'Elorion Credit Card Account', 'PL1110287057184030391474990101', 'Loan disbursement', 'loan-disbursement',
   'Elorion Credit Card Account', 'a204118d-76e6-4a5e-98b2-731008cefa5e', 'Elorion Balance', 'cash-loan',
   'loan', 'Loan', 5000, 'PLN', '2026-10-23T19:49:34.220Z');

COMMIT;

-- UWAGA: kasuje wszystkie tabele Elorion razem z danymi.
-- Uruchamiaj tylko świadomie, na bazie deweloperskiej, a potem ponownie schema.sql i seed.sql.

DROP TABLE IF EXISTS loan_installments, transactions, recurring_payments, card_secure_data,
  cards, loans, loan_offer_commissions, loan_offers, accounts, categories, reference_rates,
  exchange_rates, sessions, user_settings, user_consents, user_addresses, user_contact, user_personal,
  user_profiles, users, registration_requests, trusted_devices, login_history,
  pending_operations, otp_challenges CASCADE;

export type BankAccountRow = {
  iban: string;
  holder_name: string;
  close_match_test_name: string | null;
  status: "ACTIVE" | "INACTIVE";
};

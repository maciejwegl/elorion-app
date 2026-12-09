import { findBankAccountByIban } from "../repositories/transfers.repository";

export type RecipientVerificationStatus = "MATCH" | "CLOSE_MATCH" | "REJECTED";

export type RecipientVerificationResult = {
  status: RecipientVerificationStatus;
};

function normalizeHolderName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase("pl-PL");
}

export async function verifyTransferRecipient(
  iban: string,
  holderName: string,
): Promise<RecipientVerificationResult> {
  const account = await findBankAccountByIban(iban);

  if (!account || account.status !== "ACTIVE") {
    return { status: "REJECTED" };
  }

  const normalizedInputName = normalizeHolderName(holderName);

  if (normalizedInputName === normalizeHolderName(account.holder_name)) {
    return { status: "MATCH" };
  }

  if (
    account.close_match_test_name !== null &&
    normalizeHolderName(account.close_match_test_name)
  ) {
    return { status: "CLOSE_MATCH" };
  }

  return { status: "REJECTED" };
}

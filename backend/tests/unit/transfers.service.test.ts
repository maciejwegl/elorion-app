import { beforeEach, describe, expect, it, vi } from "vitest";
import { getToday } from "../../src/utils/dateUtils";

const mocks = vi.hoisted(() => ({
  getAccountsByUserId: vi.fn(),
  findBankAccountByIban: vi.fn(),
  insertPendingOperation: vi.fn(),
  getUserMeService: vi.fn(),
}));

vi.mock("../../src/repositories/transfers.repository", () => ({
  findBankAccountByIban: mocks.findBankAccountByIban,
  insertPendingOperation: mocks.insertPendingOperation,
  finalizeTransfer: vi.fn(),
  findPendingOperationById: vi.fn(),
  markExpiredPendingOperation: vi.fn(),
  schedulePendingOperation: vi.fn(),
}));

vi.mock("../../src/services/accounts.service", () => ({
  getAccountsByUserId: mocks.getAccountsByUserId,
}));

vi.mock("../../src/services/user.service", () => ({
  getUserMeService: mocks.getUserMeService,
}));

vi.mock("../../src/config/database", () => ({ pool: { query: vi.fn() } }));
vi.mock("../../src/services/otp.service", () => ({ createOtpChallenge: vi.fn() }));
vi.mock("../../src/services/sms.service", () => ({ sendOtpSms: vi.fn() }));
vi.mock("../../src/services/currency.service", () => ({ createCurrencyQuote: vi.fn() }));

import { prepareTransfer } from "../../src/services/transfers.service";

const recipientIban = "PL61109010140000071219812874";

function request() {
  return {
    type: "external" as const,
    fromAccountId: "source-id",
    toAccountId: null,
    recipient: {
      name: "Jan Kowalski",
      iban: "pl61 1090 1014 0000 0712 1981 2874",
    },
    title: "Test transfer",
    amount: "10.00",
    date: getToday(),
  };
}

function sourceAccount(accountNumber: string) {
  return {
    id: "source-id",
    name: "Source",
    identification: { type: "IBAN", value: accountNumber },
    status: "ACTIVE",
    balance: 100,
    currency: "PLN",
  };
}

describe("external transfer IBAN normalization", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects an invalid IBAN before looking up the recipient", async () => {
    const transfer = request();
    transfer.recipient.iban = "invalid";

    await expect(prepareTransfer("user-id", transfer)).rejects.toThrow(
      "wrong_format",
    );
    expect(mocks.findBankAccountByIban).not.toHaveBeenCalled();
  });

  it("rejects a formatted IBAN matching the sender's account", async () => {
    mocks.getAccountsByUserId.mockResolvedValue([sourceAccount(recipientIban)]);

    await expect(prepareTransfer("user-id", request())).rejects.toThrow(
      "Recipient account cannot be the source account.",
    );
    expect(mocks.findBankAccountByIban).not.toHaveBeenCalled();
  });

  it("verifies and stores the normalized recipient IBAN", async () => {
    mocks.getAccountsByUserId.mockResolvedValue([sourceAccount("PL000000")]);
    mocks.findBankAccountByIban.mockResolvedValue({
      iban: recipientIban,
      holder_name: "Jan Kowalski",
      close_match_test_name: null,
      status: "ACTIVE",
    });
    mocks.getUserMeService.mockResolvedValue({
      firstName: "Anna",
      lastName: "Nowak",
    });
    mocks.insertPendingOperation.mockResolvedValue({ id: "transfer-id" });

    const result = await prepareTransfer("user-id", request());

    expect(mocks.findBankAccountByIban).toHaveBeenCalledWith(recipientIban);
    expect(result.preparedTransfer.recipient.accountNumber).toBe(recipientIban);
    expect(mocks.insertPendingOperation).toHaveBeenCalledWith(
      "user-id",
      "EXTERNAL_TRANSFER",
      expect.objectContaining({
        recipient: { name: "Jan Kowalski", accountNumber: recipientIban },
      }),
      expect.any(String),
      expect.any(Date),
    );
  });
});

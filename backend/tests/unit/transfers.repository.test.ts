import { beforeEach, describe, expect, it, vi } from "vitest";
import { getToday } from "../../src/utils/dateUtils";

const mocks = vi.hoisted(() => ({
  mockBanksQuery: vi.fn(),
  connect: vi.fn(),
  query: vi.fn(),
  release: vi.fn(),
}));

vi.mock("../../src/config/mockBanksDatabase", () => ({
  mockBanksPool: { query: mocks.mockBanksQuery },
}));

vi.mock("../../src/config/database", () => ({
  pool: { connect: mocks.connect },
}));

import {
  finalizeTransfer,
  findBankAccountByIban,
} from "../../src/repositories/transfers.repository";

const sourceAccount = {
  id: "source-id",
  name: "Source",
  identification_value: "SOURCE",
  currency: "PLN",
  balance: "100.00",
  status: "ACTIVE",
};

const targetAccount = {
  id: "target-id",
  name: "Target",
  identification_value: "TARGET",
  currency: "PLN",
  balance: "0.00",
  status: "ACTIVE",
};

function pendingOperation() {
  return {
    id: "transfer-id",
    user_id: "user-id",
    type: "INTERNAL_TRANSFER",
    status: "PENDING_AUTHORIZATION",
    expires_at: new Date(Date.now() + 60_000),
    payload: {
      type: "internal",
      sender: { name: "Source", accountNumber: "SOURCE" },
      recipient: { name: "Target", accountNumber: "TARGET" },
      title: "Test transfer",
      amount: "10.00",
      currency: "PLN",
      date: getToday(),
      conversion: null,
    },
  };
}

describe("transfers repository", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.connect.mockResolvedValue({
      query: mocks.query,
      release: mocks.release,
    });
  });

  it("finds mock bank accounts by normalized account number", async () => {
    const account = {
      iban: "PL1234",
      holder_name: "Test",
      close_match_test_name: null,
      status: "ACTIVE",
    };
    mocks.mockBanksQuery.mockResolvedValue({ rows: [account] });

    await expect(findBankAccountByIban("pl12 34")).resolves.toEqual(account);
    expect(mocks.mockBanksQuery).toHaveBeenCalledWith(
      expect.stringMatching(/account_number AS iban[\s\S]*WHERE account_number = \$1/),
      ["PL1234"],
    );
  });

  it.each([
    ["source", [sourceAccount, { ...sourceAccount, id: "other-id" }, targetAccount]],
    ["target", [sourceAccount, targetAccount, { ...targetAccount, id: "other-id" }]],
  ])("rejects an ambiguous %s account and rolls back", async (_, accounts) => {
    mocks.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ rows: [pendingOperation()] })
      .mockResolvedValueOnce({ rows: accounts })
      .mockResolvedValueOnce({});

    await expect(finalizeTransfer("transfer-id", "user-id")).rejects.toThrow(
      "Account number is ambiguous.",
    );
    expect(mocks.query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(mocks.query).toHaveBeenCalledTimes(4);
    expect(mocks.release).toHaveBeenCalledOnce();
  });

  it("rolls back when the target account cannot be credited", async () => {
    mocks.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ rows: [pendingOperation()] })
      .mockResolvedValueOnce({ rows: [sourceAccount, targetAccount] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 0 })
      .mockResolvedValueOnce({});

    await expect(finalizeTransfer("transfer-id", "user-id")).rejects.toThrow(
      "Target account could not be credited.",
    );
    expect(mocks.query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(mocks.release).toHaveBeenCalledOnce();
  });

  it("completes a transfer when both accounts are updated", async () => {
    mocks.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ rows: [pendingOperation()] })
      .mockResolvedValueOnce({ rows: [sourceAccount, targetAccount] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({});

    await expect(finalizeTransfer("transfer-id", "user-id")).resolves.toEqual({
      transferId: "transfer-id",
      status: "COMPLETED",
      requiresOtp: false,
    });
    expect(mocks.query).toHaveBeenLastCalledWith("COMMIT");
    expect(mocks.release).toHaveBeenCalledOnce();
  });
});

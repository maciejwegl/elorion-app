import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resetTransfer } from "../features/operations/transfer/transferSlice";
import {
  confirmTransfer,
  prepareTransfer,
  verifyTransferOtp,
  verifyTransferRecipient,
} from "../services/transferService";
import { accountsKeys } from "./useAccounts";
import { useAppDispatch } from "./redux";
import type { TransferDraft } from "../types/transfer-types";

export const transferKeys = {
  prepared: (transferId: string) =>
    ["transfers", "prepared", transferId] as const,
};

export function useValidateTransferRecipient() {
  return useMutation({
    mutationFn: async ({
      iban,
      holderName,
    }: {
      iban: string;
      holderName: string;
    }) => verifyTransferRecipient(iban, holderName),
  });
}

export function usePrepareTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (draft: TransferDraft) => {
      const response = await prepareTransfer(draft);

      if (!response.transferId || !response.preparedTransfer) {
        throw new Error("The transfer response is incomplete.");
      }

      return response;
    },
    onSuccess: (response) => {
      queryClient.setQueryData(
        transferKeys.prepared(response.transferId),
        response.preparedTransfer,
      );
    },
  });
}

export function useConfirmTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (transferId: string) => confirmTransfer(transferId),
    onSuccess: (response) => {
      if (response.status === "COMPLETED" && !response.requiresOtp) {
        void queryClient.invalidateQueries({ queryKey: accountsKeys.all });
        void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      }
    },
  });
}

export function useVerifyTransferOtp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      challengeId,
      code,
    }: {
      challengeId: string;
      code: string;
    }) => verifyTransferOtp(challengeId, code),

    onSuccess: (response) => {
      if (response.status === "COMPLETED") {
        void queryClient.invalidateQueries({ queryKey: accountsKeys.all });
        void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      }
    },
  });
}

export function useResetTransfer() {
  const dispatch = useAppDispatch();

  function handleResetTransfer(): void {
    dispatch(resetTransfer());
  }

  return handleResetTransfer;
}

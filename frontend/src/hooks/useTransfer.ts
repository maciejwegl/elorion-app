import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resetTransfer } from "../features/operations/transfer/transferSlice";
import {
  confirmTransfer,
  prepareTransfer,
  verifyTransferOtp,
} from "../services/transferService";
import { accountsKeys } from "./useAccounts";
import { useAppDispatch } from "./redux";

export const transferKeys = {
  prepared: (transferId: string) => ["transfers", "prepared", transferId] as const,
};

export function usePrepareTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (...args: Parameters<typeof prepareTransfer>) => {
      const response = await prepareTransfer(...args);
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
    mutationFn: confirmTransfer,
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
    mutationFn: ({ transferId, code }: { transferId: string; code: string }) =>
      verifyTransferOtp(transferId, code),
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

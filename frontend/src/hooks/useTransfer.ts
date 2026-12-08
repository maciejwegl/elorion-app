import { resetTransfer } from "../features/operations/transfer/transferSlice";
import { useAppDispatch } from "./redux";

export function useResetTransfer() {
  const dispatch = useAppDispatch();

  function handleResetTransfer(): void {
    dispatch(resetTransfer());
  }

  return handleResetTransfer;
}

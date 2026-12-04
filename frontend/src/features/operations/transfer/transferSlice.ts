import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type TransferType = "internal" | "external";
export type TransferStep = "form" | "confirmation" | "result";

export interface TransferDraft {
  type: TransferType;
  fromAccountId: string | null;
  toAccountId: string | null;

  recipient: {
    name: string;
    iban: string;
  };

  title: string;
  amount: string;
  date: string;
}

export interface TransferState {
  step: TransferStep;
  draft: TransferDraft;
}

export const initialState: TransferState = {
  step: "form",

  draft: {
    type: "external",
    fromAccountId: null,
    toAccountId: null,
    recipient: {
      name: "",
      iban: "",
    },
    title: "",
    amount: "",
    date: "",
  },
};

const transferSlice = createSlice({
  name: "transfer",
  initialState,

  reducers: {
    setTransferStep(state, action: PayloadAction<TransferStep>) {
      state.step = action.payload;
    },

    setTransferType(state, action: PayloadAction<TransferType>) {
      state.draft.type = action.payload;
    },

    setFromAccountId(state, action: PayloadAction<string | null>) {
      const selectedId = action.payload;

      if (selectedId && selectedId === state.draft.toAccountId) {
        state.draft.toAccountId = state.draft.fromAccountId;
      }

      state.draft.fromAccountId = selectedId;
    },

    setToAccountId(state, action: PayloadAction<string | null>) {
      const selectedId = action.payload;

      if (selectedId && selectedId === state.draft.fromAccountId) {
        state.draft.fromAccountId = state.draft.toAccountId;
      }

      state.draft.toAccountId = selectedId;
    },

    setRecipientName(state, action: PayloadAction<string>) {
      state.draft.recipient.name = action.payload;
    },

    setRecipientIban(state, action: PayloadAction<string>) {
      state.draft.recipient.iban = action.payload;
    },
    setTransferTitle(state, action: PayloadAction<string>) {
      state.draft.title = action.payload;
    },

    setTransferAmount(state, action: PayloadAction<string>) {
      state.draft.amount = action.payload;
    },

    setTransferDate(state, action: PayloadAction<string>) {
      state.draft.date = action.payload;
    },

    swapTransferAccounts(state) {
      const previousFrom = state.draft.fromAccountId;

      state.draft.fromAccountId = state.draft.toAccountId;
      state.draft.toAccountId = previousFrom;
    },

    resetTransfer() {
      return initialState;
    },
  },
});

export const {
  setTransferStep,
  setTransferType,
  setFromAccountId,
  setToAccountId,
  setRecipientName,
  setRecipientIban,
  setTransferTitle,
  setTransferAmount,
  setTransferDate,
  swapTransferAccounts,
  resetTransfer,
} = transferSlice.actions;

export default transferSlice.reducer;

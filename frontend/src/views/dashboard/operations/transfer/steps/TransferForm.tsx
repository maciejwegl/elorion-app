import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { SegmentedControls } from "../../../../../components/shared/segmented-controls/SegmentedControls";
import type {
  SegmentedControlOption,
  TransferType,
} from "../../../../../components/shared/segmented-controls/SegmentedControls";
import "./transfer-form.css";
import { AccountDropdown } from "../../../../../components/shared/dropdown/account-dropdown/AccountDropdown";
import { useAccounts } from "../../../../../hooks/useAccounts";
import { useUserMe } from "../../../../../hooks/useUserMe";
import { InputField } from "../../../../../components/shared/InputField";
import { useFormValidation } from "../../../../../hooks/useFormValidation";

import {
  getTransferValidationValues,
  validateTransferForm,
} from "../validation/transferValidation";
import { useAppDispatch, useAppSelector } from "../../../../../hooks/redux";
import type { TransferValidationValues } from "../../../../../types/transfer-types";
import {
  setFromAccountId,
  setRecipientIban,
  setRecipientName,
  setToAccountId,
  setTransferAmount,
  setTransferDate,
  setTransferTitle,
  setTransferType,
  swapTransferAccounts,
} from "../../../../../features/operations/transfer/transferSlice";
import { AmountField } from "../components/AmountField";
import { Link, useNavigate } from "react-router-dom";
import { FormProgress } from "../../../../../components/shared/form-progress/FormProgress";
import {
  usePrepareTransfer,
  useResetTransfer,
} from "../../../../../hooks/useTransfer";
import { getTodayString } from "../../../../../utils/dateUtils";

const scheduledOptions: SegmentedControlOption<"0" | "1">[] = [
  { value: "0", content: <span className="transfer-schedule-label">No</span> },
  { value: "1", content: <span className="transfer-schedule-label">Yes</span> },
];

const transferTypeOptions: SegmentedControlOption<TransferType>[] = [
  {
    value: "internal",
    content: (
      <>
        <span className="icon-wrapper">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 7l-18 0" />
            <path d="M18 10l3 -3l-3 -3" />
            <path d="M6 20l-3 -3l3 -3" />
            <path d="M3 17l18 0" />
          </svg>
        </span>
        <div className="button-content">
          <span className="button-title">Domestic transfer</span>
          <span className="button-description">Instant | no fee</span>
        </div>
      </>
    ),
  },
  {
    value: "external",
    content: (
      <>
        <span className="icon-wrapper">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 21l18 0" />
            <path d="M3 10l18 0" />
            <path d="M5 6l7 -3l7 3" />
            <path d="M4 10l0 11" />
            <path d="M20 10l0 11" />
            <path d="M8 14l0 3" />
            <path d="M12 14l0 3" />
            <path d="M16 14l0 3" />
          </svg>
        </span>
        <div className="button-content">
          <span className="button-title">External transfer</span>
          <span className="button-description">To another bank account</span>
        </div>
      </>
    ),
  },
];

export function TransferForm() {
  const draft = useAppSelector((state) => state.operations.transfer.draft);
  const [isScheduled, setIsScheduled] = useState(
    () => draft.date !== getTodayString(),
  );

  const {
    data: accounts,
    isLoading: isAccountsLoading,
    isError: isAccountsError,
  } = useAccounts();

  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();

  const availableAccounts = useMemo(() => accounts ?? [], [accounts]);
  const locale = userMe?.locale ?? "pl-PL";

  const dispatch = useAppDispatch();

  const validationValues = getTransferValidationValues(draft);

  const validation = useFormValidation<TransferValidationValues>({
    values: validationValues,
    validate: (values) => validateTransferForm(values, draft.type),
  });

  const navigate = useNavigate();
  const preparation = usePrepareTransfer();

  // Initialize deafult accounts

  useEffect(() => {
    if (!availableAccounts.length || draft.fromAccountId !== null) {
      return;
    }

    const primary =
      availableAccounts.find((account) => account.isPrimary) ??
      availableAccounts[0];

    const otherAccount = availableAccounts.find(
      (account) => account.id !== primary.id,
    );

    dispatch(setFromAccountId(primary.id));
    dispatch(setToAccountId(otherAccount?.id ?? null));
  }, [availableAccounts, draft.fromAccountId, dispatch]);

  // Selecting accounts

  const accountFrom =
    availableAccounts.find((account) => account.id === draft.fromAccountId) ??
    null;
  const accountTo =
    availableAccounts.find((account) => account.id === draft.toAccountId) ??
    null;
  const currency = accountFrom?.currency ?? userMe?.currency ?? "PLN";

  /* Dropdown options */

  const accountsForFrom = availableAccounts.filter(
    (account) => account.id !== draft.fromAccountId,
  );
  const accountsForTo = availableAccounts.filter(
    (account) => account.id !== draft.toAccountId,
  );

  // EVENT HANDLERS

  /* Type change */
  function handleTypeChange(nextType: TransferType) {
    dispatch(setTransferType(nextType));
    validation.resetValidation();
  }

  /* Selecting account from */

  function handleSelectAccountFrom(selectedId: string) {
    const shouldSwap = selectedId === draft.toAccountId;

    const nextValues: TransferValidationValues = {
      ...validationValues,
      fromAccountId: selectedId,
      toAccountId: shouldSwap ? draft.fromAccountId : draft.toAccountId,
    };

    dispatch(setFromAccountId(selectedId));

    validation.handleChange("fromAccountId", nextValues);
    validation.handleChange("amount", nextValues);
    validation.handleChange("recipientIban", nextValues);

    if (shouldSwap) {
      validation.handleChange("toAccountId", nextValues);
    }
  }

  /* Selecting account to */

  function handleSelectAccountTo(selectedId: string) {
    const shouldSwap = selectedId === draft.fromAccountId;

    const nextValues: TransferValidationValues = {
      ...validationValues,
      fromAccountId: shouldSwap ? draft.toAccountId : draft.fromAccountId,
      toAccountId: selectedId,
    };
    dispatch(setToAccountId(selectedId));

    validation.handleChange("toAccountId", nextValues);

    if (shouldSwap) {
      validation.handleChange("fromAccountId", nextValues);
      validation.handleChange("amount", nextValues);
      validation.handleChange("recipientIban", nextValues);
    }
  }

  // Swap accounts

  function handleSwapAccounts() {
    const nextValues: TransferValidationValues = {
      ...validationValues,
      fromAccountId: draft.toAccountId,
      toAccountId: draft.fromAccountId,
    };

    dispatch(swapTransferAccounts());
    validation.handleChange("fromAccountId", nextValues);
    validation.handleChange("toAccountId", nextValues);
    validation.handleChange("amount", nextValues);
  }

  // Recipient name

  function handleRecipientNameChange(event: ChangeEvent<HTMLInputElement>) {
    const recipientName = event.target.value;
    dispatch(setRecipientName(recipientName));

    validation.handleChange("recipientName", {
      ...validationValues,
      recipientName,
    });
  }

  // Recipient IBAN

  function handleRecipientIbanChange(event: ChangeEvent<HTMLInputElement>) {
    const recipientIban = event.target.value;
    dispatch(setRecipientIban(recipientIban));
    validation.handleChange("recipientIban", {
      ...validationValues,
      recipientIban,
    });
  }

  // Title

  function handleTitleChange(event: ChangeEvent<HTMLInputElement>) {
    const title = event.target.value;
    dispatch(setTransferTitle(title));
    validation.handleChange("title", { ...validationValues, title });
  }

  // Transfer date

  function handleScheduledChange(value: "0" | "1") {
    const scheduled = value === "1";
    setIsScheduled(scheduled);

    if (!scheduled) {
      const date = getTodayString();
      dispatch(setTransferDate(date));
      validation.handleChange("date", { ...validationValues, date });
    }
  }

  function handleDateChange(event: ChangeEvent<HTMLInputElement>) {
    const date = event.target.value;
    dispatch(setTransferDate(date));
    validation.handleChange("date", { ...validationValues, date });
  }

  // Amount

  function updateAmount(value: string): void {
    const amount = value.trim().replace(",", ".");

    if (!/^(?:\d+(?:\.\d{0,2})?)?$/.test(amount)) return;

    dispatch(setTransferAmount(amount));

    validation.handleChange("amount", {
      ...validationValues,
      amount,
    });
  }

  function handleAmountChange(event: ChangeEvent<HTMLInputElement>): void {
    const amount = event.target.value;
    updateAmount(amount);
  }

  function handleAmountBlur(): void {
    validation.handleBlur("amount");
  }

  function handleQuickAmount(amount: number): void {
    updateAmount(String(amount));
  }

  //  Handle submit
  function handleSubmitTransfer(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validation.validateForm()) {
      return;
    }

    preparation.mutate(draft, {
      onSuccess: (response) => {
        navigate("/app/transfer/confirmation", {
          state: { transferId: response.transferId },
        });
      },
    });
  }

  const handleResetTransfer = useResetTransfer();

  function handleCloseTransfer() {
    validation.resetValidation();
    handleResetTransfer();
  }

  const isLoading = isAccountsLoading || isUserMeLoading;

  return (
    <div className="transfer card card-glass">
      <header className="view-header">
        <div className="heading-wrapper">
          <h2 className="section-heading">New transfer</h2>

          <Link
            className="btn-close"
            to="/app/home"
            aria-label="Close transfer view"
            onClick={handleCloseTransfer}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-x preview-icon"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </Link>
        </div>

        <FormProgress title="" currentStep={1} totalSteps={3} />
        <p className="header-text">
          Choose where the money goes and how much to send.
        </p>
      </header>

      <SegmentedControls
        ariaLabel="Transfer type"
        value={draft.type}
        options={transferTypeOptions}
        onChange={handleTypeChange}
      />

      {isLoading && <div className="operations-spinner"></div>}

      {isAccountsError && <div>Could not load accounts.</div>}

      {isUserMeError && <div role="alert">Could not load user data.</div>}

      <form className="operation-form" onSubmit={handleSubmitTransfer}>
        <div className="form-group">
          {/* Account from input */}

          <div className="input-field">
            <span className="label">From account</span>
            <AccountDropdown
              accounts={accountsForFrom}
              selectedAccount={accountFrom}
              onSelect={handleSelectAccountFrom}
              locale={locale}
              currency={currency}
              useAccountCurrency
            />
            <span className="error-msg">
              {validation.getVisibleError("fromAccountId")}
            </span>
          </div>

          {/* Swap account button */}
          <div className="direction">
            <button
              className="btn-swap"
              type="button"
              onClick={handleSwapAccounts}
              aria-label="Swap accounts"
              disabled={draft.type !== "internal" || !accountFrom || !accountTo}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 3l0 18" />
                <path d="M10 18l-3 3l-3 -3" />
                <path d="M7 21l0 -18" />
                <path d="M20 6l-3 -3l-3 3" />
              </svg>
            </button>
          </div>

          <div className="transfer-recipient">
            <div
              className={`transfer-recipient-option${
                draft.type === "internal" ? "" : " hidden"
              }`}
            >
              {/* Account to dropdown */}

              <div className="input-field">
                <span className="label">To account</span>
                <AccountDropdown
                  accounts={accountsForTo}
                  selectedAccount={accountTo}
                  onSelect={handleSelectAccountTo}
                  locale={locale}
                  currency={currency}
                  useAccountCurrency
                />
                <span className="error-msg" role="alert">
                  {validation.getVisibleError("toAccountId")}
                </span>
              </div>
            </div>

            <div
              className={`transfer-recipient-option${
                draft.type === "external" ? "" : " hidden"
              }`}
            >
              {/* Recipient name input */}

              <div className="input-field">
                <label className="label" htmlFor="external-recipient-name">
                  Recipient name
                </label>

                <div className="input-wrapper">
                  <input
                    className="input"
                    id="external-recipient-name"
                    type="text"
                    name="recipient-name"
                    autoComplete="name"
                    value={draft.recipient.name}
                    onChange={handleRecipientNameChange}
                    onBlur={() => validation.handleBlur("recipientName")}
                    aria-invalid={Boolean(
                      validation.getVisibleError("recipientName"),
                    )}
                  />

                  <button
                    type="button"
                    className="btn-search-recipient"
                    title="Search saved recipients"
                    aria-label="Search saved recipients"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                      <circle cx="19" cy="11" r="2.5" />
                      <path d="m21 13 1.5 1.5" />
                    </svg>
                  </button>
                </div>

                <p id="external-recipient-name-error" className="error-text">
                  {validation.getVisibleError("recipientName")}
                </p>
              </div>

              {/* Iban input */}

              <InputField
                id="iban"
                label="Account number (IBAN)"
                name="iban"
                type="text"
                value={draft.recipient.iban}
                onChange={handleRecipientIbanChange}
                onBlur={() => validation.handleBlur("recipientIban")}
                error={validation.getVisibleError("recipientIban")}
                autoComplete="off"
                maxLength={100}
                placeholder="PL00 0000 0000 0000 0000 0000"
              />
            </div>
          </div>
        </div>
        <div className="form-group">
          <InputField
            id="transfer-title"
            label="Title"
            name="transfer-title"
            type="text"
            value={draft.title}
            onChange={handleTitleChange}
            onBlur={() => validation.handleBlur("title")}
            error={validation.getVisibleError("title")}
            autoComplete="title"
            maxLength={100}
          />
        </div>

        <AmountField
          value={draft.amount}
          currency={currency}
          locale={locale}
          availableFunds={accountFrom?.balance ?? 0}
          error={validation.getVisibleError("amount")}
          onChange={handleAmountChange}
          onBlur={handleAmountBlur}
          onQuickAmount={handleQuickAmount}
        />

        <div className="transfer-schedule">
          <div className="transfer-schedule-header">
            <span>Future transfer date?</span>
            <SegmentedControls
              value={isScheduled ? "1" : "0"}
              options={scheduledOptions}
              onChange={handleScheduledChange}
              ariaLabel="Future transfer date?"
              className="transfer-schedule-control"
            />
          </div>
          {isScheduled && (
            <div className="form-group">
              <InputField
                id="transfer-date"
                label=""
                name="transfer-date"
                type="date"
                value={draft.date}
                onChange={handleDateChange}
                onBlur={() => validation.handleBlur("date")}
                error={validation.getVisibleError("date")}
              />
            </div>
          )}
        </div>

        {/* Action buttons */}

        {preparation.isError && (
          <p className="error-text" role="alert">
            {preparation.error.message}
          </p>
        )}
        <div className="form-actions">
          <button
            type="submit"
            className="operation-btn operation-btn--next"
            disabled={preparation.isPending}
          >
            <span>Submit</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000000"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 14l11 -11" />
              <path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}

import { useAccounts } from "../../../../hooks/useAccounts";
import { useUserMe } from "../../../../hooks/useUserMe";
import { AccountSlider } from "../components/account-slider/AccountSlider";
import "./balance-card.css";

export function BalanceCard() {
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

  const isLoading = isAccountsLoading || isUserMeLoading;
  const isError = isAccountsError || isUserMeError;

  const usersAccounts = accounts ?? [];
  const locale = userMe?.locale ?? "pl-PL";
  const owner = userMe ? `${userMe.firstName} ${userMe.lastName}` : "";
  const account =
    usersAccounts.find((acc) => acc.isPrimary) ?? usersAccounts[0];

  return (
    <div className="main-card account-overview">
      {isLoading ? (
        <div className="operations-spinner"></div>
      ) : isError || !account ? (
        <p>Could not load accounts.</p>
      ) : (
        <AccountSlider accounts={usersAccounts} owner={owner} locale={locale} />
      )}
    </div>
  );
}

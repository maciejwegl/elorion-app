import { formatGroupNumbers } from "../../../../../utils/accountHelpers";

type AccountRowProps = {
  name: string;
  accountNumber: string;
  label: string;
  variant: "from" | "to";
};

export function AccountRow({
  name,
  accountNumber,
  label,
  variant,
}: AccountRowProps) {
  return (
    <div className="summary-row summary-row--account">
      <span
        className={`account-avatar account-avatar--${variant}`}
        aria-hidden="true"
      >
        AK
      </span>

      <div className="account-info">
        <span className="transfer-summary-label">{label}</span>
        <span className="account-name">{name}</span>
        <span className="account-number">
          {formatGroupNumbers(accountNumber)}
        </span>
      </div>
    </div>
  );
}

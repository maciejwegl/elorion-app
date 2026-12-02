import { Link } from "react-router-dom";
import { ProductSlider } from "../components/product-slider/ProductSlider";
import "./products-card.css";

import { useAccounts } from "../../../../hooks/useAccounts";
import { useUserMe } from "../../../../hooks/useUserMe";
import { useCards } from "../../../../hooks/useCards";
import { useActiveLoans } from "../../../../hooks/useLoans";
import type { ProductsData } from "../../../../types/products-types";

export function ProductsCard() {
  // User data
  const { data: userMe } = useUserMe();

  // Accounts
  const {
    data: accounts,
    isLoading: isAccountsLoading,
    isError: isAccountsError,
  } = useAccounts();

  // Cards
  const {
    data: cards,
    isLoading: isCardsLoading,
    isError: isCardsError,
  } = useCards();

  // Loans
  const {
    data: loans,
    isLoading: isLoansLoading,
    isError: isLoansError,
  } = useActiveLoans();

  const productsData: ProductsData = {
    accounts,
    cards,
    loans,
    locale: userMe?.locale ?? "pl-PL",
    currency: userMe?.currency ?? "PLN",
    timezone: userMe?.timezone ?? "Europe/Warsaw",
  };

  const productsStatus = {
    accounts: { isLoading: isAccountsLoading, isError: isAccountsError },
    cards: {
      isLoading: isCardsLoading || isAccountsLoading,
      isError: isCardsError || isAccountsError,
    },
    loans: { isLoading: isLoansLoading, isError: isLoansError },
  };

  return (
    <div className="card-products card-glass products" id="products">
      <div className="card-header hidden">
        <h4 className="card-heading">Your products</h4>
        <Link className="btn-card" id="view-products" to="/app/products">
          view all
        </Link>
      </div>
      <ProductSlider
        productsData={productsData}
        productsStatus={productsStatus}
      />
    </div>
  );
}

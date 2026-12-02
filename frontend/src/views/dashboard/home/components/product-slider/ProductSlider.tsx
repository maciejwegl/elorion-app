import type {
  ProductsData,
  ProductsStatus,
} from "../../../../../types/products-types";
import "./product-slider.css";
import { mapAccount, mapCard, mapLoan } from "./productMapper";
import { ProductSlide } from "./ProductSlide";
import { AddProductButton } from "./AddProductButton";
import { useEffect, useState } from "react";
import { useRef } from "react";

type ProductKey = "accounts" | "cards" | "loans";
const PRODUCT_TABS: { key: ProductKey; label: string }[] = [
  { key: "accounts", label: "Accounts" },
  { key: "cards", label: "Cards" },
  { key: "loans", label: "Loans" },
];

export function ProductSlider({
  productsData,
  productsStatus,
}: {
  productsData: ProductsData;
  productsStatus: ProductsStatus;
}) {
  const [activeProduct, setActiveProduct] = useState<ProductKey>("accounts");
  const sliderRef = useRef<HTMLDivElement>(null);

  /* Click on tab */
  function handleTabClick(product: ProductKey) {
    /* Find slide with product key same as tab  */
    const slide = sliderRef.current?.querySelector(
      `[data-product="${product}"]`,
    );

    /* Smooth scroll into the new slide */
    slide?.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });

    /* Set new slide as activeProduct */
    setActiveProduct(product);
  }

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveProduct(
              entry.target.getAttribute("data-product") as ProductKey,
            );
          }
        });
      },
      { root: slider, threshold: 0.7 },
    );

    slider
      .querySelectorAll(".product-slide")
      .forEach((slide) => observer.observe(slide));

    return () => observer.disconnect();
  }, []);

  const accounts = productsData?.accounts ?? [];
  const cards = productsData?.cards ?? [];
  const loans = productsData?.loans ?? [];

  const accountItems = accounts.map((acc) =>
    mapAccount(acc, productsData?.locale),
  );
  const cardsItems = cards.map((card) =>
    mapCard(card, accounts, productsData?.locale),
  );
  const loansItems = loans.map((loan) =>
    mapLoan(loan, productsData?.locale, productsData?.timezone),
  );

  return (
    <div className="products-overview">
      <nav className="products-tabs">
        {PRODUCT_TABS.map((tab) => (
          <button
            key={tab.key}
            className={`product-tab ${activeProduct === tab.key ? "active" : ""}`}
            onClick={() => handleTabClick(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="products-slider" ref={sliderRef}>
        {/* Accounts */}
        <ProductSlide
          product="accounts"
          className="accounts-slide"
          items={accountItems}
          isLoading={productsStatus.accounts.isLoading}
          isError={productsStatus.accounts.isError}
        />

        {/* Cards */}
        <ProductSlide
          product="cards"
          className="cards"
          items={cardsItems}
          isLoading={productsStatus.cards.isLoading}
          isError={productsStatus.cards.isError}
        >
          <AddProductButton id="order-card" label="Add new card" />
        </ProductSlide>

        {/* Loans */}
        <ProductSlide
          product="loans"
          className="loans"
          items={loansItems}
          isLoading={productsStatus.loans.isLoading}
          isError={productsStatus.loans.isError}
        >
          <AddProductButton id="get-loan" label="Get loan" />
        </ProductSlide>
      </div>
    </div>
  );
}

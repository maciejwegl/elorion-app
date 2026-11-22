import type { ProductsData } from "../../../../../types/products-types";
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
}: {
  productsData: ProductsData;
}) {
  const [activeProduct, setActiveProduct] = useState<ProductKey>("accounts");
  const sliderRef = useRef<HTMLDivElement>(null);
  const { accounts, cards, loans, locale, timezone } = productsData;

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
          items={accounts.map((account) => mapAccount(account, locale))}
        />

        {/* Cards */}
        <ProductSlide
          product="cards"
          className="cards"
          items={cards.map((card) => mapCard(card, accounts, locale))}
        >
          <AddProductButton id="order-card" label="Add new card" />
        </ProductSlide>

        {/* Loans */}
        <ProductSlide
          product="loans"
          className="loans"
          items={loans.activeLoans.map((loan) =>
            mapLoan(loan, locale, timezone),
          )}
        >
          <AddProductButton id="get-loan" label="Get loan" />
        </ProductSlide>
      </div>
    </div>
  );
}

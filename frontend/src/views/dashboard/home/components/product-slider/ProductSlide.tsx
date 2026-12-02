import type { ReactNode } from "react";
import type { ProductItem } from "../../../../../types/products-types";
import { ProductListItem } from "./ProductListItem";

type ProductSlideProps = {
  product: "accounts" | "cards" | "loans";
  className: string;
  items: ProductItem[];
  children?: ReactNode;
  isLoading?: boolean;
  isError?: boolean;
};

export function ProductSlide({
  product,
  className,
  items,
  children,
  isLoading,
  isError,
}: ProductSlideProps) {
  return (
    <div className={`product-slide ${className}`} data-product={product}>
      {isLoading ? (
        <div className="operations-spinner"></div>
      ) : isError ? (
        <div className="slide-message">Could not load products data.</div>
      ) : items.length === 0 ? (
        <div className="slide-message">No products available.</div>
      ) : (
        <ul className="product-list">
          {items.map((item) => (
            <ProductListItem key={item.id} item={item} />
          ))}
        </ul>
      )}

      {children}
    </div>
  );
}

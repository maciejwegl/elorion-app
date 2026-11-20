import type { ReactNode } from "react";
import type { ProductItem } from "../../../../../types/products-types";
import { ProductListItem } from "./ProductListItem";

type ProductSlideProps = {
  product: "accounts" | "cards" | "loans";
  className: string;
  items: ProductItem[];
  children?: ReactNode;
};

export function ProductSlide({
  product,
  className,
  items,
  children,
}: ProductSlideProps) {
  return (
    <div className={`product-slide ${className}`} data-product={product}>
      <ul className="product-list">
        {items.map((item) => (
          <ProductListItem key={item.id} item={item} />
        ))}
      </ul>
      {children}
    </div>
  );
}

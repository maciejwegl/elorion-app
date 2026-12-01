import { Link } from "react-router-dom";
import { ProductSlider } from "../components/product-slider/ProductSlider";
import "./products-card.css";
import type { ProductsData } from "../../../../types/products-types";
import { useEffect, useState } from "react";
import { fetchProducts } from "../../../../services/productsService";

export function ProductsCard() {
  const [data, setData] = useState<ProductsData | null>(null);

  useEffect(() => {
    fetchProducts().then((data) => setData(data));
  });

  if (!data) return;

  return (
    <div className="card-products card-glass products" id="products">
      <div className="card-header hidden">
        <h4 className="card-heading">Your products</h4>
        <Link className="btn-card" id="view-products" to="/app/products">
          view all
        </Link>
      </div>
      <ProductSlider productsData={data} />
    </div>
  );
}

import { Link } from "react-router-dom";
import { ProductSlider } from "../../../../components/dashboard/product-slider/ProductSlider";
import "./products-card.css";

export function ProductsCard() {
  return (
    <div className="card-products card-glass products" id="products">
      <div className="card-header hidden">
        <h4 className="card-heading">Your products</h4>
        <Link className="btn-card" id="view-products" to="/app/products">
          view all
        </Link>
      </div>
      <ProductSlider />
    </div>
  );
}

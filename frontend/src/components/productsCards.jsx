import { Link } from "react-router-dom";

function ProductsCards({ product }) {
  const BASEURL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");
  const imageURL = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `${BASEURL}${product.image}`
    : "";

  return (
    <Link to={`/product/${product.id}`} className="group block h-full">
      <div className="h-full bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-blue-400 hover:shadow-lg transition-all duration-300">
        {/* Product Image */}
        <div className="relative h-52 sm:h-60 bg-slate-100 p-5 flex items-center justify-center overflow-hidden">
          {imageURL ? (
            <img
              src={imageURL}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <span className="text-sm text-gray-500">No image available</span>
          )}

          <span className="absolute top-3 left-3 text-xs font-medium text-gray-500 bg-white px-2.5 py-1 rounded-md border border-gray-100">
            Product
          </span>
        </div>

        {/* Product Information */}
        <div className="p-4 sm:p-5 flex flex-col bg-white">
          <h2 className="text-sm sm:text-base font-medium text-gray-800 leading-6 line-clamp-2 min-h-12 group-hover:text-indigo-600 transition-colors duration-300">
            {product.name}
          </h2>

          {/* Price */}
          <div className="mt-3">
            <p className="text-xl font-bold text-blue-600">${product.price}</p>
          </div>

          {/* View Product */}
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-blue-600">
              View Product
            </span>

            <span className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
              →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default ProductsCards;

import { useEffect, useState } from "react";
import ProductsCards from "../components/productsCards";

function ProductsList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const BASE_URL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");

  useEffect(() => {
    const controller = new AbortController();

    if (!BASE_URL) {
      return () => controller.abort();
    }

    fetch(`${BASE_URL}/api/products/`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("The products response has an invalid format.");
        }
        setProducts(data);
        setLoading(false);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setError(error.message);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [BASE_URL]);

  if (!BASE_URL) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
            <p className="text-center font-semibold text-red-600">
                VITE_DJANGO_BASE_URL is not configured.
            </p>
        </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-700">
            Loading products...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-200 text-center max-w-md w-full">
          <p className="text-lg font-semibold text-red-600 mb-2">
            Something went wrong
          </p>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 sm:px-6 lg:px-10 pt-24 pb-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Products List
          </h1>

          <p className="text-sm sm:text-base text-gray-500">
            {products.length} Products
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.length > 0 ? (
            products.map((product) => (
              <ProductsCards key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full bg-white rounded-2xl border border-gray-200 p-10 text-center">
              <p className="text-lg font-semibold text-gray-700 mb-2">
                No products available
              </p>
              <p className="text-sm text-gray-500">Please check back later.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductsList;

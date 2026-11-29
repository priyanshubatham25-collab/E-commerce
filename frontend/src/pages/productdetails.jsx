import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { getAccessToken } from "../utills/auth";

function ProductDetails() {
  const { id } = useParams();
  const BASEURL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");
  const navigate = useNavigate();

  const [productResult, setProductResult] = useState({
    id: null,
    product: null,
    error: null,
  });
  const [cartMessage, setCartMessage] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!BASEURL) {
      return undefined;
    }

    const controller = new AbortController();

    fetch(`${BASEURL}/api/products/${id}/`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch product");
        return response.json();
      })
      .then((data) => {
        setProductResult({ id, product: data, error: null });
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setProductResult({ id, product: null, error: error.message });
        }
      });

    return () => controller.abort();
  }, [id, BASEURL]);

  const loading = Boolean(BASEURL) && productResult.id !== id;
  const error = BASEURL
    ? productResult.id === id
      ? productResult.error
      : null
    : "VITE_DJANGO_BASE_URL is not configured.";
  const product = productResult.id === id ? productResult.product : null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-blue-600 text-xl font-semibold">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <p className="bg-white p-6 rounded-lg text-red-500 font-semibold">
          Error: {error}
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-100 p-10 text-center text-gray-600">
        No product found
      </div>
    );
  }

  const handleAddToCart = async () => {
    setCartMessage("");
    if (!getAccessToken()) {
      navigate("/login");
      return;
    }

    setAddingToCart(true);
    try {
      await addToCart(product.id);
      setCartMessage("Added to your cart.");
    } catch (error) {
      if (!getAccessToken()) {
        navigate("/login");
        return;
      }
      setCartMessage(error.message || "Unable to add this product to your cart.");
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-24">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {/* Product Image */}
          <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-center">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-80 object-contain"
            />
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              {product.name}
            </h1>

            <p className="text-gray-500 mb-6 whitespace-pre-line">
              {product.description}
            </p>

            <p className="text-3xl font-bold text-blue-600 mb-8">
              ${product.price}
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                {addingToCart ? "Adding..." : "Add to Cart"}
              </button>

              <Link
                to="/"
                className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300"
              >
                Back to Home
              </Link>
            </div>
            {cartMessage && (
              <p className="mt-4 text-sm text-gray-700" role="status">
                {cartMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;

import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";
import { getAccessToken } from "../utills/auth";

const BASE_URL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(
  /\/+$/,
  "",
);

function CartPage() {
  const { cartItems, total, cartError, removeFromCart, updateQuantity } = useCart();
  const isLoggedIn = Boolean(getAccessToken());

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 pt-24">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-3xl font-bold text-gray-800">Your Cart</h1>

        {!isLoggedIn ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="mb-6 text-gray-600">Log in to view your cart.</p>
            <Link
              to="/login"
              className="inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-blue-700"
            >
              Login
            </Link>
          </div>
        ) : (
          <>
            {cartError && (
              <p className="mb-4 rounded-lg bg-red-50 p-4 text-red-700" role="alert">
                {cartError}
              </p>
            )}
            {cartItems.length === 0 ? (
              <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                <div className="mb-4 text-5xl">🛒</div>
                <h2 className="mb-2 text-xl font-bold text-gray-800">
                  Your Cart is Empty
                </h2>
                <p className="mb-6 text-gray-500">
                  Looks like you haven't added anything to your cart yet.
                </p>
                <Link
                  to="/"
                  className="inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-blue-700"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <>
                <ul className="space-y-4">
                  {cartItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-md"
                    >
                      {item.image && (
                        <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gray-50 p-2">
                          <img
                            src={
                              item.image.startsWith("http")
                                ? item.image
                                : `${BASE_URL}${item.image}`
                            }
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      )}

                      <div className="min-w-40 flex-1">
                        <h2 className="font-semibold text-gray-800">{item.name}</h2>
                        <p className="mt-1 font-semibold text-blue-600">
                          ${item.price}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-500">
                          Quantity
                        </span>

                        <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                Math.max(1, item.quantity - 1),
                              )
                            }
                            disabled={item.quantity <= 1}
                            className="flex h-9 w-9 items-center justify-center bg-gray-50 text-xl font-bold text-gray-700 transition-colors duration-200 hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            −
                          </button>

                          <span className="w-10 text-center font-semibold text-gray-800">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="flex h-9 w-9 items-center justify-center bg-gray-50 text-xl font-bold text-gray-700 transition-colors duration-200 hover:bg-blue-600 hover:text-white"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition-all duration-200 hover:bg-red-600 hover:text-white"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-lg font-medium text-gray-600">
                      Total Amount
                    </span>
                    <span className="text-2xl font-bold text-gray-700">
                      ${total.toFixed(2)}
                    </span>
                  </div>

                  <Link
                    to="/checkout"
                    className="block w-full rounded-xl bg-blue-600 px-6 py-3 text-center font-semibold text-white transition-colors duration-200 hover:bg-blue-700"
                  >
                    Proceed to Checkout
                  </Link>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default CartPage;

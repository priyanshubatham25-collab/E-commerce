import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../utills/auth";
import { useCart } from "../context/CartContext";

function CheckoutPage() {
  const BASE_URL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(
    /\/+$/,
    "",
  );
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [form, setform] = useState({
    name: "",
    address: "",
    phone: "",
    payment_method: "COD",
  });

  const [Loading, setLoading] = useState(false);
  const [message, setmessage] = useState(null);

  const handleChange = (e) => {
    setform({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setmessage(null);

    try {
      if (!BASE_URL) {
        throw new Error("VITE_DJANGO_BASE_URL is not configured");
      }

      const res = await authFetch(`${BASE_URL}/api/orders/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        setmessage("success");
        clearCart();

        setTimeout(() => {
          navigate("/");
        }, 2500);
      } else {
        setmessage(
          data?.error ||
            data?.detail ||
            `Failed to place order (${res.status}). Please try again.`,
        );
      }
    } catch (error) {
      setmessage(error.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 hover:border-gray-400 placeholder-gray-400";

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-10">
          <span className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-xs font-bold uppercase mb-4">
            Secure Checkout
          </span>

          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900">
            Complete Your <span className="text-blue-600">Order</span>
          </h1>

          <p className="text-gray-500 mt-3">
            Just a few more steps to get your favourite products.
          </p>
        </div>

        {/* Checkout Form */}
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-9 border border-gray-200">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800">
              Delivery Information
            </h2>

            <p className="text-gray-400 text-sm mt-1">
              Enter your details below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={form.phone}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Full Address
              </label>

              <textarea
                name="address"
                placeholder="House number, street, city, state, PIN code..."
                value={form.address}
                onChange={handleChange}
                required
                rows="4"
                className={`${inputStyle} resize-none`}
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                Choose Payment Method
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    value: "COD",
                    title: "Cash on Delivery",
                    icon: "💵",
                  },
                  {
                    value: "UPI",
                    title: "UPI Payment",
                    icon: "📱",
                  },
                  {
                    value: "CreditCard",
                    title: "Credit Card",
                    icon: "💳",
                  },
                ].map((method) => (
                  <label
                    key={method.value}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer ${
                      form.payment_method === method.value
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 bg-white hover:border-blue-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={method.value}
                      checked={form.payment_method === method.value}
                      onChange={handleChange}
                      className="sr-only"
                    />

                    <span className="text-3xl">{method.icon}</span>

                    <span
                      className={`text-xs font-bold text-center ${
                        form.payment_method === method.value
                          ? "text-blue-700"
                          : "text-gray-600"
                      }`}
                    >
                      {method.title}
                    </span>

                    {form.payment_method === method.value && (
                      <span className="text-blue-600 text-xs">✓</span>
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                className={`p-4 rounded-xl text-sm font-medium flex items-center gap-3 ${
                  message === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-600 border border-red-200"
                }`}
              >
                <span className="text-xl">
                  {message === "success" ? "✓" : "⚠"}
                </span>

                {message === "success"
                  ? "Your order has been placed successfully!"
                  : message}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={Loading || message === "success"}
              className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-md transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {Loading ? (
                <span className="flex items-center justify-center gap-3">
                  <span className="w-5 h-5 border-2 border-gray-300 border-t-white rounded-full animate-spin"></span>
                  Processing Your Order...
                </span>
              ) : message === "success" ? (
                "Order Confirmed"
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Place My Order
                  <span>→</span>
                </span>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-10">
          <p className="text-sm text-gray-400">
            © 2026 Your Store. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;

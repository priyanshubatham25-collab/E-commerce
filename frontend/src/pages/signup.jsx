
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authFetch } from "../utills/auth";

function Signup() {
  const BASE = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setMsg("");

    if (!BASE) {
      setMsg("VITE_DJANGO_BASE_URL is not configured.");
      return;
    }

    if (form.password !== form.password2) {
      setMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await authFetch(`${BASE}/api/register/`, {
        method: "POST",
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setMsg("Account created successfully! Redirecting to login...");

        setTimeout(() => {
          navigate("/login");
        }, 1200);
      } else {
        setMsg(
          data.detail ||
            JSON.stringify(data) ||
            "Signup failed. Please try again."
        );

        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setMsg(error.message || "Signup failed. Please try again.");
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full px-4 py-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-400 outline-none transition-all duration-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/70 border border-gray-100 p-6 sm:p-8">

        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-block text-3xl font-extrabold tracking-tight text-gray-900 mb-5"
          >
            <span className="text-blue-600">Easy</span>Shop
            <span className="text-blue-600">.</span>
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Create your account
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Sign up to start shopping with EasyShop.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="signup-username"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Username
            </label>

            <input
              id="signup-username"
              name="username"
              autoComplete="username"
              onChange={handleChange}
              value={form.username}
              placeholder="Choose a username"
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Email
            </label>

            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              onChange={handleChange}
              value={form.email}
              placeholder="you@example.com"
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Password
            </label>

            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              onChange={handleChange}
              value={form.password}
              placeholder="Create a password"
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label
              htmlFor="signup-password2"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Confirm password
            </label>

            <input
              id="signup-password2"
              name="password2"
              type="password"
              autoComplete="new-password"
              onChange={handleChange}
              value={form.password2}
              placeholder="Enter your password again"
              className={inputStyle}
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 rounded-xl text-white font-bold shadow-lg transition-all duration-300 ${
              loading
                ? "bg-blue-400 cursor-not-allowed opacity-80"
                : "bg-blue-600 shadow-blue-600/20 hover:bg-blue-700 hover:shadow-blue-600/30 active:scale-[0.98]"
            }`}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {msg && (
          <p
            role="status"
            className={`mt-5 p-3 rounded-lg text-sm text-center font-medium border ${
              msg.includes("successfully")
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-red-50 text-red-600 border-red-200"
            }`}
          >
            {msg}
          </p>
        )}

        <p className="text-center text-sm text-gray-500 mt-7">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
          >
            Login
          </Link>
        </p>

      </section>
    </main>
  );
}

export default Signup;

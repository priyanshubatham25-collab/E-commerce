
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authFetch, saveToken } from "../utills/auth";

function Login() {
  const BASE = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");
  const [form, setForm] = useState({ username: "", password: "" });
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

    setLoading(true);

    try {
      const response = await authFetch(`${BASE}/api/token/`, {
        method: "POST",
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        saveToken(data);
        setMsg("Login successful! Redirecting...");

        setTimeout(() => {
          navigate("/");
        }, 500);
      } else {
        setMsg(
          data.detail ||
            "Login failed. Please check your username and password."
        );
        setLoading(false);
      }
    } catch (error) {
      setMsg(error.message || "An error occurred. Please try again.");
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
            Welcome back
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Log in to your EasyShop account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="login-username"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Username
            </label>

            <input
              id="login-username"
              name="username"
              autoComplete="username"
              onChange={handleChange}
              value={form.username}
              placeholder="Enter your username"
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Password
            </label>

            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              onChange={handleChange}
              value={form.password}
              placeholder="Enter your password"
              className={inputStyle}
              required
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 rounded-xl text-white font-bold shadow-lg transition-all duration-300 ${
              loading
                ? "bg-blue-400 cursor-not-allowed opacity-80"
                : "bg-blue-600 shadow-blue-600/20 hover:bg-blue-700 hover:shadow-blue-600/30 active:scale-[0.98]"
            }`}
          >
            {loading ? "Login..." : "Login"}
          </button>
        </form>

        {msg && (
          <p
            role="status"
            className={`mt-5 p-3 rounded-lg text-sm text-center font-medium border ${
              msg.includes("successful")
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-red-50 text-red-600 border-red-200"
            }`}
          >
            {msg}
          </p>
        )}

        <p className="text-center text-sm text-gray-500 mt-7">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-bold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
          >
            Sign up
          </Link>
        </p>

      </section>
    </main>
  );
}

export default Login;

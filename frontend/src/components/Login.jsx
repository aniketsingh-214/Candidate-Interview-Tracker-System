import { useState } from "react";
import { api } from "../api";

const Login = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState("register"); 
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (mode === "register") {
        const res = await api.post("/auth/register", {
          name: form.name,
          email: form.email,
          password: form.password,
        });
        onLoginSuccess(res.data.token);
      } else {
        const res = await api.post("/auth/login", {
          email: form.email,
          password: form.password,
        });
        onLoginSuccess(res.data.token);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again."
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white shadow-lg rounded-2xl px-6 py-8 border border-slate-200">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6 text-center">
            {mode === "login" ? "Login to your account" : "Create an account"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 inline-flex justify-center items-center px-4 py-2.5 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
              >
                {mode === "login" ? "Login" : "Register & Login"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setMode((m) => (m === "login" ? "register" : "login"))
                }
                className="text-xs sm:text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                {mode === "login"
                  ? "New here? Register"
                  : "Already have an account? Login"}
              </button>
            </div>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          Candidate Interview Tracker System
        </p>
      </div>
    </div>
  );
};

export default Login;

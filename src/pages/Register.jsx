import { useState } from "react";
import { Link } from "react-router-dom";
import { signUp } from "../services/authService";

export default function Register({ setupError }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    major: "",
    bio: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setIsLoading(true);

    try {
      await signUp(
        formData.email,
        formData.password,
        formData.name,
        formData.major,
        formData.bio
      );

      setSuccess(
        "Account created! Check your email for a confirmation link if required."
      );

      setFormData({
        name: "",
        email: "",
        major: "",
        bio: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.message || "Unable to create your account.");
    } finally {
      setIsLoading(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

  const labelStyle =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4 py-12">

      <section className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 shadow-xl shadow-emerald-900/10 sm:p-10">

        {/* HEADER */}
        <div className="mb-8 text-center">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-3xl font-bold text-white shadow-lg shadow-emerald-600/20">
            S
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-emerald-950">
            Join SkillSwap
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Connect with students. Share your skills. Learn together.
          </p>

        </div>

        {/* REGISTRATION FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* NAME */}
          <div>
            <label htmlFor="name" className={labelStyle}>
              Full Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your full name"
              autoComplete="name"
              required
              className={inputStyle}
            />
          </div>

          {/* EMAIL */}
          <div>
            <label htmlFor="email" className={labelStyle}>
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@university.edu"
              autoComplete="email"
              required
              className={inputStyle}
            />
          </div>

          {/* MAJOR */}
          <div>
            <label htmlFor="major" className={labelStyle}>
              Major
            </label>

            <input
              id="major"
              name="major"
              type="text"
              value={formData.major}
              onChange={handleChange}
              placeholder="e.g. Computer Science"
              className={inputStyle}
            />
          </div>

          {/* BIO */}
          <div>
            <label htmlFor="bio" className={labelStyle}>
              About You (Optional)
            </label>

            <textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="What skills would you like to share or learn?"
              rows={3}
              className={`${inputStyle} resize-none`}
            />
          </div>

          {/* PASSWORD */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div>
              <label htmlFor="password" className={labelStyle}>
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create password"
                autoComplete="new-password"
                minLength={6}
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className={labelStyle}>
                Confirm Password
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
                autoComplete="new-password"
                required
                className={inputStyle}
              />
            </div>

          </div>

          {/* ERROR MESSAGE */}
          {setupError && <p role="status">{setupError}</p>}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {success && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {success}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        {/* FOOTER */}
        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <p className="text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>

      </section>
    </div>
  );
}
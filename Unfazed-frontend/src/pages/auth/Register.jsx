import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    headline: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-[#F7F7F4]">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-7">
          <span className="w-9 h-9 rounded-xl bg-[#1E3A34] text-white flex items-center justify-center font-serif text-lg font-semibold">
            U
          </span>
          <span className="font-serif text-2xl font-semibold text-[#1E3A34] tracking-tight">
            Unfazed
          </span>
        </div>

        <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-8">
          <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
            Create your practice
          </h1>
          <p className="text-sm text-[#5C6660] mt-1.5">
            Get your branded booking link in seconds.
          </p>

          {error && (
            <div className="mt-5 p-3.5 rounded-xl bg-[#FDECEC] text-[#9E2A2B] text-sm border border-[#F5CECE]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                Full Name
              </label>
              <input
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                placeholder="Dr. Ananya Sharma"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                placeholder="ananya@unfazed.in"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  minLength={6}
                  required
                  value={form.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white pl-3.5 pr-14 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#5C6660] hover:text-[#1E3A34] transition-colors cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                Headline{" "}
                <span className="text-[#5C6660] font-normal">(optional)</span>
              </label>
              <input
                name="headline"
                type="text"
                value={form.headline}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                placeholder="Clinical Psychologist • Anxiety & Trauma"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer mt-2"
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 pt-5 border-t border-[#E5E7E2] text-center text-sm text-[#5C6660]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-[#1E3A34] hover:text-[#3F6A5A] underline underline-offset-2"
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-[#5C6660]">
          Calm, clinical practice management for therapists in India.
        </p>
      </div>
    </div>
  );
};

export default Register;

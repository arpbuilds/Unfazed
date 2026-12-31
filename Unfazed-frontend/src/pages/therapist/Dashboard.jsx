import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

const Dashboard = () => {
  const { therapist, setTherapist, logout } = useAuth();
  const [form, setForm] = useState({
    name: "",
    slug: "",
    headline: "",
    bio: "",
    specializations: "",
    languages: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (therapist) {
      setForm({
        name: therapist.name || "",
        slug: therapist.slug || "",
        headline: therapist.headline || "",
        bio: therapist.bio || "",
        specializations: (therapist.specializations || []).join(", "),
        languages: (therapist.languages || []).join(", "),
      });
    }
  }, [therapist]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: "", message: "" });
    try {
      const payload = {
        name: form.name,
        slug: form.slug,
        headline: form.headline,
        bio: form.bio,
        specializations: form.specializations
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        languages: form.languages
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const { data } = await axiosInstance.put("/therapists/profile", payload);
      setTherapist(data.therapist);
      setStatus({ type: "success", message: "Profile updated successfully." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Unfazed</h1>
          <p className="text-xs text-slate-500">Therapist Dashboard</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-slate-900 underline"
          >
            Profile
          </Link>
          <Link
            to="/schedule"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Schedule
          </Link>
          <Link
            to="/clients"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Clients
          </Link>
          <Link
            to="/notes"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Notes
          </Link>
          <Link
            to="/analytics"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Analytics
          </Link>
          {therapist?.slug && (
            <Link
              to={`/${therapist.slug}`}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Public Page
            </Link>
          )}
          <button
            onClick={logout}
            className="text-sm rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Your Branded Profile
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            This information appears on your public link shared with clients.
          </p>

          {status.message && (
            <div
              className={`mt-4 p-3 rounded-lg text-sm border ${
                status.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {status.message}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Branded Link Slug
                </label>
                <input
                  name="slug"
                  type="text"
                  required
                  value={form.slug}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Headline
              </label>
              <input
                name="headline"
                type="text"
                value={form.headline}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Bio
              </label>
              <textarea
                name="bio"
                rows={4}
                value={form.bio}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Specializations (comma-separated)
              </label>
              <input
                name="specializations"
                type="text"
                value={form.specializations}
                onChange={handleChange}
                placeholder="Anxiety, CBT, Trauma"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Languages (comma-separated)
              </label>
              <input
                name="languages"
                type="text"
                value={form.languages}
                onChange={handleChange}
                placeholder="English, Hindi"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

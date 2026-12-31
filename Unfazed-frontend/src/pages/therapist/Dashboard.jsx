import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

const Dashboard = () => {
  const { therapist, setTherapist } = useAuth();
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
  const [copied, setCopied] = useState(false);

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

  const handleCopyLink = async () => {
    if (!therapist?.slug) return;
    const url = `${window.location.origin}/${therapist.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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

  const publicUrl = therapist?.slug
    ? `${window.location.origin}/${therapist.slug}`
    : "";

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
            Your Branded Profile
          </h1>
          <p className="text-sm text-[#5C6660] mt-1">
            This information appears on your public booking link shared with
            clients.
          </p>
        </div>

        {/* Shareable Public Link Card */}
        {publicUrl && (
          <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
            <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider mb-2">
              Your Public Booking Link
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#F7F7F4] border border-[#E5E7E2] text-sm text-[#1E3A34] font-medium truncate">
                {publicUrl}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    copied
                      ? "bg-[#E6F4EE] text-[#176044] border border-[#CBE6D9]"
                      : "bg-[#1E3A34] hover:bg-[#3F6A5A] text-white"
                  }`}
                >
                  {copied ? (
                    <>
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect
                          x="9"
                          y="9"
                          width="13"
                          height="13"
                          rx="2"
                          ry="2"
                        />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      Copy Link
                    </>
                  )}
                </button>
                <a
                  href={`/${therapist.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E2421] px-4 py-2.5 text-sm font-medium transition-colors"
                >
                  Open
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Profile Form Card */}
        <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 sm:p-8">
          {status.message && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-sm border ${
                status.type === "success"
                  ? "bg-[#E6F4EE] text-[#176044] border-[#CBE6D9]"
                  : "bg-[#FDECEC] text-[#9E2A2B] border-[#F5CECE]"
              }`}
            >
              {status.message}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                  Name
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                  Branded Link Slug
                </label>
                <input
                  name="slug"
                  type="text"
                  required
                  value={form.slug}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                Headline
              </label>
              <input
                name="headline"
                type="text"
                value={form.headline}
                onChange={handleChange}
                placeholder="Clinical Psychologist • Anxiety & Trauma"
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                Bio
              </label>
              <textarea
                name="bio"
                rows={4}
                value={form.bio}
                onChange={handleChange}
                placeholder="Share your therapeutic approach, credentials, and who you work with."
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                  Specializations (comma-separated)
                </label>
                <input
                  name="specializations"
                  type="text"
                  value={form.specializations}
                  onChange={handleChange}
                  placeholder="Anxiety, CBT, Trauma"
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
                  Languages (comma-separated)
                </label>
                <input
                  name="languages"
                  type="text"
                  value={form.languages}
                  onChange={handleChange}
                  placeholder="English, Hindi"
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </Layout>
  );
};

export default Dashboard;

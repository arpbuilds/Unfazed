import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import DOMPurify from "dompurify";
import axiosInstance from "../../api/axiosInstance";
import ChatWindow from "../../components/chat/ChatWindow";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const STATUS_BADGE = {
  paid: "bg-[#E6F4EE] text-[#176044]",
  confirmed: "bg-[#E6F4EE] text-[#176044]",
  scheduled: "bg-[#E6F4EE] text-[#176044]",
  completed: "bg-[#EBF1EE] text-[#1E3A34]",
  pending: "bg-[#FDF3E3] text-[#9A5B13]",
  cancelled: "bg-[#FDECEC] text-[#9E2A2B]",
  refunded: "bg-[#FDECEC] text-[#9E2A2B]",
  failed: "bg-[#FDECEC] text-[#9E2A2B]",
};

const ClientPortal = () => {
  const { slug } = useParams();
  const [email, setEmail] = useState("");
  const [portal, setPortal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLookup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await axiosInstance.post(`/portal/${slug}/lookup`, {
        email: email.trim(),
      });
      setPortal(data.portal);
    } catch (err) {
      setPortal(null);
      setError(
        err.response?.data?.message || "Could not load your client portal.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#1E2421]">
      {/* Minimal Client Header */}
      <header className="bg-white/90 backdrop-blur border-b border-[#E5E7E2]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#1E3A34] text-white flex items-center justify-center font-serif text-sm font-semibold">
              U
            </span>
            <div className="leading-tight">
              <p className="font-serif text-lg font-semibold text-[#1E3A34] tracking-tight">
                Unfazed
              </p>
            </div>
            <span className="hidden sm:inline text-xs font-medium text-[#5C6660] border-l border-[#E5E7E2] pl-2.5">
              Client Portal
            </span>
          </div>
          <Link
            to={`/${slug}`}
            className="text-xs sm:text-sm font-medium text-[#1E3A34] hover:text-[#3F6A5A] transition-colors"
          >
            ← Back to Booking Page
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {/* Lookup Card */}
        <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-7 sm:p-8">
          <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
            Access Your Portal
          </h1>
          <p className="text-sm text-[#5C6660] mt-1.5 leading-relaxed">
            Enter the email you booked with to view your sessions, invoices,
            shared notes, and private chat.
          </p>

          <form
            onSubmit={handleLookup}
            className="mt-5 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer shrink-0"
            >
              {loading ? "Loading..." : "View Portal"}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl text-sm bg-[#FDECEC] text-[#9E2A2B] border border-[#F5CECE]">
              {error}
            </div>
          )}
        </section>

        {portal && (
          <div className="space-y-6">
            {/* Welcome Card */}
            <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                  Welcome back
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#1E2421] mt-0.5">
                  {portal.client.name}
                </h2>
                <p className="text-xs text-[#5C6660] mt-0.5">
                  Care with {portal.therapist.name}
                </p>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#E6F4EE] text-[#176044] self-start sm:self-auto">
                Active Portal
              </span>
            </div>

            {/* Shared Notes */}
            <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 sm:p-7 space-y-4">
              <h3 className="font-serif text-xl font-semibold text-[#1E2421]">
                Shared Notes
              </h3>
              {portal.sharedNotes.length === 0 ? (
                <p className="text-sm text-[#5C6660] py-4 px-4 rounded-xl bg-[#F7F7F4] border border-dashed border-[#E5E7E2]">
                  No shared notes from your therapist yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {portal.sharedNotes.map((n) => (
                    <article
                      key={n._id}
                      className="rounded-xl border border-[#E5E7E2] bg-[#F7F7F4]/50 p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-[#1E2421]">
                          {n.title}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#E6F4EE] text-[#176044] shrink-0">
                          Shared
                        </span>
                      </div>
                      <div
                        className="text-sm text-[#1E2421]/85 leading-relaxed [&_h3]:font-semibold [&_h3]:text-[#1E3A34] [&_h3]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(n.content || ""),
                        }}
                      />
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Live Chat */}
            <ChatWindow
              key={`${slug}:${portal.client.email}`}
              roomId={`${slug}:${portal.client.email}`}
              senderRole="client"
              senderName={portal.client.name}
              title={`Chat with ${portal.therapist.name}`}
              subtitle="Direct message with your therapist"
            />

            {/* Sessions & Payments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6">
                <h3 className="font-serif text-lg font-semibold text-[#1E2421] mb-3">
                  Your Sessions
                </h3>
                {portal.sessions.length === 0 ? (
                  <p className="text-sm text-[#5C6660]">No sessions yet.</p>
                ) : (
                  <ul className="divide-y divide-[#E5E7E2] text-sm">
                    {portal.sessions.map((s) => (
                      <li
                        key={s._id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-[#1E2421] font-medium">{s.date}</p>
                          <p className="text-[#5C6660] text-xs mt-0.5">
                            {s.startTime} – {s.endTime}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                            STATUS_BADGE[s.status] ||
                            "bg-[#EFEFEA] text-[#5C6660]"
                          }`}
                        >
                          {s.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6">
                <h3 className="font-serif text-lg font-semibold text-[#1E2421] mb-3">
                  Invoices
                </h3>
                {portal.payments.length === 0 ? (
                  <p className="text-sm text-[#5C6660]">No invoices yet.</p>
                ) : (
                  <ul className="divide-y divide-[#E5E7E2] text-sm">
                    {portal.payments.map((p) => (
                      <li
                        key={p._id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-[#1E2421] font-semibold">
                            {formatINR(p.amount)}
                          </p>
                          <p className="text-[#5C6660] text-xs uppercase mt-0.5">
                            {p.method}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                            STATUS_BADGE[p.status] ||
                            "bg-[#FDF3E3] text-[#9A5B13]"
                          }`}
                        >
                          {p.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}

        <footer className="pt-2 pb-6 text-center text-xs text-[#5C6660]">
          Powered by{" "}
          <span className="font-serif font-semibold text-[#1E3A34]">
            Unfazed
          </span>
        </footer>
      </main>
    </div>
  );
};

export default ClientPortal;

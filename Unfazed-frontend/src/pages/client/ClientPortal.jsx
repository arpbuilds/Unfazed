import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import ChatWindow from "../../components/chat/ChatWindow";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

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
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Unfazed</h1>
          <p className="text-xs text-slate-500">Client Portal</p>
        </div>
        <Link
          to={`/${slug}`}
          className="text-sm font-medium text-slate-700 hover:text-slate-900 underline"
        >
          ← Back to Booking Page
        </Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-xl font-bold text-slate-900">
            Access Your Portal
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Enter the email you booked with to view your sessions, invoices, and
            shared notes.
          </p>

          <form
            onSubmit={handleLookup}
            className="mt-4 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-slate-900 text-white px-5 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Loading..." : "View Portal"}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 rounded-lg text-sm bg-red-50 text-red-700 border border-red-200">
              {error}
            </div>
          )}
        </section>

        {portal && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Welcome back
              </p>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                {portal.client.name}
              </h3>
              <p className="text-xs text-slate-500">
                Care with {portal.therapist.name}
              </p>
            </div>

            {/* Shared Notes */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Shared Notes
              </h3>
              {portal.sharedNotes.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No shared notes from your therapist yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {portal.sharedNotes.map((n) => (
                    <article
                      key={n._id}
                      className="rounded-xl border border-slate-200 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          {n.title}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Shared
                        </span>
                      </div>
                      <div
                        className="text-sm text-slate-700 leading-relaxed [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h3]:mt-2 [&_ul]:list-disc [&_ul]:pl-5"
                        dangerouslySetInnerHTML={{ __html: n.content }}
                      />
                    </article>
                  ))}
                </div>
              )}
            </section>
            <ChatWindow
              roomId={`${slug}:${portal.client.email}`}
              senderRole="client"
              senderName={portal.client.name}
              title={`Chat with ${portal.therapist.name}`}
            />

            {/* Sessions & Payments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Your Sessions
                </h3>
                {portal.sessions.length === 0 ? (
                  <p className="text-sm text-slate-500">No sessions yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-200 text-sm">
                    {portal.sessions.map((s) => (
                      <li key={s._id} className="py-2.5 flex justify-between">
                        <span className="text-slate-900 font-medium">
                          {s.date}
                        </span>
                        <span className="text-slate-600 text-xs">
                          {s.startTime} – {s.endTime} · {s.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Invoices
                </h3>
                {portal.payments.length === 0 ? (
                  <p className="text-sm text-slate-500">No invoices yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-200 text-sm">
                    {portal.payments.map((p) => (
                      <li key={p._id} className="py-2.5 flex justify-between">
                        <span className="text-slate-900 font-medium">
                          {formatINR(p.amount)}
                        </span>
                        <span className="text-slate-600 text-xs capitalize">
                          {p.status} · {p.method}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClientPortal;

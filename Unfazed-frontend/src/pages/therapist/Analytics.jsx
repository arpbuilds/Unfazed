import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import axiosInstance from "../../api/axiosInstance";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const BarRow = ({ label, value, total, colorClass = "bg-[#1E3A34]" }) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#1E2421] capitalize">
          {label.replace("_", " ")}
        </span>
        <span className="text-[#5C6660]">
          {value} ({pct}%)
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-[#EFEFEA] overflow-hidden">
        <div
          className={`h-full rounded-full ${colorClass} transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const Analytics = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const { data } = await axiosInstance.get("/analytics/overview");
        setOverview(data.overview);
      } catch {
        setError("Failed to load analytics overview.");
      } finally {
        setLoading(false);
      }
    };
    loadOverview();
  }, []);

  const clients = overview?.clients || {
    total: 0,
    lead: 0,
    active: 0,
    paused: 0,
    archived: 0,
  };
  const sessions = overview?.sessions || {
    total: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0,
  };
  const notes = overview?.notes || {
    total: 0,
    progress: 0,
    SOAP: 0,
    DAP: 0,
    general: 0,
  };
  const revenue = overview?.revenue || {
    totalCollected: 0,
    totalPending: 0,
    totalRefunded: 0,
    paidCount: 0,
    pendingCount: 0,
    byMethod: {},
  };
  const upcomingSessions = overview?.upcomingSessions || [];
  const methodEntries = Object.entries(revenue.byMethod || {});

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
            Analytics Overview
          </h1>
          <p className="text-sm text-[#5C6660] mt-1">
            Live snapshot across your clients, sessions, notes, and revenue.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl text-sm bg-[#FDECEC] text-[#9E2A2B] border border-[#F5CECE]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-12 text-center text-[#5C6660]">
            <div className="inline-block w-6 h-6 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin mb-2" />
            <p className="text-sm">Loading analytics...</p>
          </div>
        ) : (
          <>
            {/* Top KPI Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
                <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                  Revenue Collected
                </p>
                <p className="text-2xl font-semibold text-[#176044] mt-1.5 tracking-tight">
                  {formatINR(revenue.totalCollected)}
                </p>
                <p className="text-xs text-[#5C6660] mt-1">
                  {formatINR(revenue.totalPending)} pending (
                  {revenue.pendingCount})
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
                <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                  Total Clients
                </p>
                <p className="text-2xl font-semibold text-[#1E2421] mt-1.5 tracking-tight">
                  {clients.total}
                </p>
                <p className="text-xs text-[#5C6660] mt-1">
                  {clients.active} active · {clients.lead} lead(s)
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
                <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                  Total Sessions
                </p>
                <p className="text-2xl font-semibold text-[#1E2421] mt-1.5 tracking-tight">
                  {sessions.total}
                </p>
                <p className="text-xs text-[#5C6660] mt-1">
                  {sessions.scheduled} scheduled · {sessions.completed}{" "}
                  completed
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
                <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                  Session Notes
                </p>
                <p className="text-2xl font-semibold text-[#1E2421] mt-1.5 tracking-tight">
                  {notes.total}
                </p>
                <p className="text-xs text-[#5C6660] mt-1">
                  {notes.SOAP} SOAP · {notes.DAP} DAP · {notes.progress}{" "}
                  progress
                </p>
              </div>
            </section>

            {/* Breakdown Panels */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 space-y-4">
                <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
                  Clients by Status
                </h2>
                <BarRow
                  label="active"
                  value={clients.active}
                  total={clients.total}
                  colorClass="bg-[#176044]"
                />
                <BarRow
                  label="lead"
                  value={clients.lead}
                  total={clients.total}
                  colorClass="bg-[#C27D27]"
                />
                <BarRow
                  label="paused"
                  value={clients.paused}
                  total={clients.total}
                  colorClass="bg-[#8E9690]"
                />
                <BarRow
                  label="archived"
                  value={clients.archived}
                  total={clients.total}
                  colorClass="bg-[#B84A4B]"
                />
              </div>

              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 space-y-4">
                <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
                  Sessions by Status
                </h2>
                <BarRow
                  label="scheduled"
                  value={sessions.scheduled}
                  total={sessions.total}
                  colorClass="bg-[#1E3A34]"
                />
                <BarRow
                  label="completed"
                  value={sessions.completed}
                  total={sessions.total}
                  colorClass="bg-[#3F6A5A]"
                />
                <BarRow
                  label="cancelled"
                  value={sessions.cancelled}
                  total={sessions.total}
                  colorClass="bg-[#B84A4B]"
                />
              </div>

              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 space-y-4">
                <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
                  Notes by Template
                </h2>
                <BarRow
                  label="progress"
                  value={notes.progress}
                  total={notes.total}
                  colorClass="bg-[#176044]"
                />
                <BarRow
                  label="SOAP"
                  value={notes.SOAP}
                  total={notes.total}
                  colorClass="bg-[#1E3A34]"
                />
                <BarRow
                  label="DAP"
                  value={notes.DAP}
                  total={notes.total}
                  colorClass="bg-[#3F6A5A]"
                />
                <BarRow
                  label="general"
                  value={notes.general}
                  total={notes.total}
                  colorClass="bg-[#8E9690]"
                />
              </div>
            </section>

            {/* Bottom Row: Revenue by Method + Upcoming Sessions */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 space-y-4">
                <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
                  Revenue by Payment Method
                </h2>
                {methodEntries.length === 0 ? (
                  <p className="text-sm text-[#5C6660] py-4">
                    No paid invoices recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {methodEntries.map(([method, amount]) => (
                      <div key={method} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#1E2421] uppercase">
                            {method.replace("_", " ")}
                          </span>
                          <span className="font-semibold text-[#1E2421]">
                            {formatINR(amount)}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#EFEFEA] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#176044] transition-all duration-300"
                            style={{
                              width: `${
                                revenue.totalCollected > 0
                                  ? Math.round(
                                      (amount / revenue.totalCollected) * 100,
                                    )
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
                    Next Upcoming Sessions
                  </h2>
                  <Link
                    to="/schedule"
                    className="text-xs font-medium text-[#1E3A34] hover:text-[#3F6A5A] hover:underline"
                  >
                    View schedule →
                  </Link>
                </div>
                {upcomingSessions.length === 0 ? (
                  <p className="text-sm text-[#5C6660] py-4">
                    No upcoming sessions scheduled.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E5E7E2]">
                    {upcomingSessions.map((s) => (
                      <li
                        key={s._id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
                      >
                        <span className="font-medium text-[#1E2421]">
                          {s.clientName}
                        </span>
                        <span className="text-xs font-medium text-[#176044] bg-[#E6F4EE] px-2.5 py-1 rounded-full self-start sm:self-auto">
                          {s.date} · {s.startTime} – {s.endTime}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Analytics;

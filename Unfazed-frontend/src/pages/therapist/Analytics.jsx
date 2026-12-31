import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../api/axiosInstance';

const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

const BarRow = ({ label, value, total, colorClass = 'bg-slate-900' }) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 capitalize">{label.replace('_', ' ')}</span>
        <span className="text-slate-500">
          {value} ({pct}%)
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${colorClass} transition-all`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const Analytics = () => {
  const { therapist, logout } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const { data } = await axiosInstance.get('/analytics/overview');
        setOverview(data.overview);
      } catch {
        setError('Failed to load analytics overview.');
      } finally {
        setLoading(false);
      }
    };
    loadOverview();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading analytics...
      </div>
    );
  }

  const clients = overview?.clients || { total: 0, lead: 0, active: 0, paused: 0, archived: 0 };
  const sessions = overview?.sessions || { total: 0, scheduled: 0, completed: 0, cancelled: 0 };
  const notes = overview?.notes || { total: 0, progress: 0, SOAP: 0, DAP: 0, general: 0 };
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
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Unfazed</h1>
          <p className="text-xs text-slate-500">Practice Analytics</p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Profile
          </Link>
          <Link to="/schedule" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Schedule
          </Link>
          <Link to="/clients" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Clients
          </Link>
          <Link to="/notes" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Notes
          </Link>
          <Link to="/payments" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Payments
          </Link>
          <Link to="/analytics" className="text-sm font-medium text-slate-900 underline">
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

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Analytics Overview</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Live snapshot across your clients, sessions, notes, and revenue.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg text-sm bg-red-50 text-red-700 border border-red-200">
            {error}
          </div>
        )}

        {/* Top KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Revenue Collected</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {formatINR(revenue.totalCollected)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {formatINR(revenue.totalPending)} pending ({revenue.pendingCount})
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Clients</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{clients.total}</p>
            <p className="text-xs text-slate-500 mt-1">
              {clients.active} active · {clients.lead} lead(s)
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Sessions</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{sessions.total}</p>
            <p className="text-xs text-slate-500 mt-1">
              {sessions.scheduled} scheduled · {sessions.completed} completed
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Session Notes</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{notes.total}</p>
            <p className="text-xs text-slate-500 mt-1">
              {notes.SOAP} SOAP · {notes.DAP} DAP · {notes.progress} progress
            </p>
          </div>
        </section>

        {/* Breakdown Panels */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Clients by Status</h3>
            <BarRow label="active" value={clients.active} total={clients.total} colorClass="bg-emerald-600" />
            <BarRow label="lead" value={clients.lead} total={clients.total} colorClass="bg-amber-500" />
            <BarRow label="paused" value={clients.paused} total={clients.total} colorClass="bg-slate-400" />
            <BarRow label="archived" value={clients.archived} total={clients.total} colorClass="bg-red-500" />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Sessions by Status</h3>
            <BarRow label="scheduled" value={sessions.scheduled} total={sessions.total} colorClass="bg-slate-900" />
            <BarRow label="completed" value={sessions.completed} total={sessions.total} colorClass="bg-emerald-600" />
            <BarRow label="cancelled" value={sessions.cancelled} total={sessions.total} colorClass="bg-red-500" />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Notes by Template</h3>
            <BarRow label="progress" value={notes.progress} total={notes.total} colorClass="bg-emerald-600" />
            <BarRow label="SOAP" value={notes.SOAP} total={notes.total} colorClass="bg-indigo-600" />
            <BarRow label="DAP" value={notes.DAP} total={notes.total} colorClass="bg-purple-600" />
            <BarRow label="general" value={notes.general} total={notes.total} colorClass="bg-slate-500" />
          </div>
        </section>

        {/* Bottom Row: Revenue by Method + Upcoming Sessions */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Revenue by Payment Method</h3>
            {methodEntries.length === 0 ? (
              <p className="text-xs text-slate-500">No paid invoices recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {methodEntries.map(([method, amount]) => (
                  <div key={method} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 uppercase">
                        {method.replace('_', ' ')}
                      </span>
                      <span className="font-semibold text-slate-900">{formatINR(amount)}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{
                          width: `${
                            revenue.totalCollected > 0
                              ? Math.round((amount / revenue.totalCollected) * 100)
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

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">Next Upcoming Sessions</h3>
              <Link to="/schedule" className="text-xs font-medium text-slate-600 hover:underline">
                View schedule →
              </Link>
            </div>
            {upcomingSessions.length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming sessions scheduled.</p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {upcomingSessions.map((s) => (
                  <li key={s._id} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-900">{s.clientName}</span>
                    <span className="text-xs text-slate-600">
                      {s.date} · {s.startTime} – {s.endTime}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Analytics;
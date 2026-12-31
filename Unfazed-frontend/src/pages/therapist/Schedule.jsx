import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const Schedule = () => {
  const { therapist, logout } = useAuth();
  const [availability, setAvailability] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [availRes, sessRes] = await Promise.all([
          axiosInstance.get("/scheduling/availability"),
          axiosInstance.get("/scheduling/sessions"),
        ]);
        setAvailability(availRes.data.availability);
        setSessions(sessRes.data.sessions || []);
      } catch {
        setStatus({
          type: "error",
          message: "Failed to load scheduling data.",
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const toggleDay = (dayOfWeek) => {
    setAvailability((prev) => ({
      ...prev,
      weeklySchedule: prev.weeklySchedule.map((day) => {
        if (day.dayOfWeek !== dayOfWeek) return day;
        const enabled = !day.enabled;
        return {
          ...day,
          enabled,
          slots:
            enabled && day.slots.length === 0
              ? [{ start: "10:00", end: "17:00" }]
              : day.slots,
        };
      }),
    }));
  };

  const updateWindow = (dayOfWeek, field, value) => {
    setAvailability((prev) => ({
      ...prev,
      weeklySchedule: prev.weeklySchedule.map((day) => {
        if (day.dayOfWeek !== dayOfWeek) return day;
        const current = day.slots[0] || { start: "10:00", end: "17:00" };
        return {
          ...day,
          slots: [{ ...current, [field]: value }],
        };
      }),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: "", message: "" });
    try {
      const { data } = await axiosInstance.put("/scheduling/availability", {
        slotDurationMinutes: Number(availability.slotDurationMinutes),
        bufferMinutes: Number(availability.bufferMinutes),
        weeklySchedule: availability.weeklySchedule,
      });
      setAvailability(data.availability);
      setStatus({
        type: "success",
        message: "Availability saved successfully.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to save availability.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading schedule...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Unfazed</h1>
          <p className="text-xs text-slate-500">Schedule & Availability</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Profile
          </Link>
          <Link
            to="/schedule"
            className="text-sm font-medium text-slate-900 underline"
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

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Weekly Availability */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Weekly Availability
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Control which days and hours clients can book on your public link.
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

          {availability && (
            <form onSubmit={handleSave} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Session Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={180}
                    value={availability.slotDurationMinutes}
                    onChange={(e) =>
                      setAvailability((prev) => ({
                        ...prev,
                        slotDurationMinutes: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Buffer Between Sessions (minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={availability.bufferMinutes}
                    onChange={(e) =>
                      setAvailability((prev) => ({
                        ...prev,
                        bufferMinutes: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {availability.weeklySchedule.map((day) => {
                  const window = day.slots[0] || {
                    start: "10:00",
                    end: "17:00",
                  };
                  return (
                    <div
                      key={day.dayOfWeek}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-slate-200"
                    >
                      <label className="flex items-center gap-3 w-36 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={day.enabled}
                          onChange={() => toggleDay(day.dayOfWeek)}
                          className="h-4 w-4 accent-slate-900"
                        />
                        <span className="text-sm font-medium text-slate-800">
                          {DAY_NAMES[day.dayOfWeek]}
                        </span>
                      </label>

                      {day.enabled ? (
                        <div className="flex items-center gap-2 text-sm">
                          <input
                            type="time"
                            value={window.start}
                            onChange={(e) =>
                              updateWindow(
                                day.dayOfWeek,
                                "start",
                                e.target.value,
                              )
                            }
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                          />
                          <span className="text-slate-400">to</span>
                          <input
                            type="time"
                            value={window.end}
                            onChange={(e) =>
                              updateWindow(day.dayOfWeek, "end", e.target.value)
                            }
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Unavailable
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Availability"}
              </button>
            </form>
          )}
        </section>

        {/* Booked Sessions */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Upcoming Sessions
          </h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-500 mt-3">
              No sessions booked yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-200">
              {sessions.map((s) => (
                <div
                  key={s._id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {s.clientName}
                    </p>
                    <p className="text-xs text-slate-500">{s.clientEmail}</p>
                  </div>
                  <div className="text-sm text-slate-700 font-medium">
                    {s.date} · {s.startTime} – {s.endTime}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Schedule;

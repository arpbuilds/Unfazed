import { useEffect, useState } from "react";
import Layout from "../../components/common/Layout";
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

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
            Schedule &amp; Availability
          </h1>
          <p className="text-sm text-[#5C6660] mt-1">
            Control which days and hours clients can book on your public link.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-12 text-center text-[#5C6660]">
            <div className="inline-block w-6 h-6 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin mb-2" />
            <p className="text-sm">Loading schedule...</p>
          </div>
        ) : (
          <>
            {/* Weekly Availability */}
            <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 sm:p-8">
              <div className="mb-5">
                <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
                  Weekly Availability
                </h2>
                <p className="text-sm text-[#5C6660] mt-0.5">
                  Configure your standard consultation hours and session
                  cadence.
                </p>
              </div>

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

              {availability && (
                <form onSubmit={handleSave} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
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
                        className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#1E2421] mb-1.5">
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
                        className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-[#E5E7E2] rounded-2xl border border-[#E5E7E2] overflow-hidden">
                    {availability.weeklySchedule.map((day) => {
                      const window = day.slots[0] || {
                        start: "10:00",
                        end: "17:00",
                      };
                      return (
                        <div
                          key={day.dayOfWeek}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 transition-colors ${
                            day.enabled ? "bg-white" : "bg-[#F7F7F4]/60"
                          }`}
                        >
                          <label className="flex items-center gap-3 w-40 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={day.enabled}
                              onChange={() => toggleDay(day.dayOfWeek)}
                              className="h-4 w-4 rounded accent-[#1E3A34]"
                            />
                            <span
                              className={`text-sm font-medium ${
                                day.enabled
                                  ? "text-[#1E2421]"
                                  : "text-[#5C6660]"
                              }`}
                            >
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
                                className="rounded-xl border border-[#E5E7E2] bg-white px-3 py-1.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                              />
                              <span className="text-[#5C6660] text-xs">to</span>
                              <input
                                type="time"
                                value={window.end}
                                onChange={(e) =>
                                  updateWindow(
                                    day.dayOfWeek,
                                    "end",
                                    e.target.value,
                                  )
                                }
                                className="rounded-xl border border-[#E5E7E2] bg-white px-3 py-1.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                              />
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-[#5C6660] bg-[#EFEFEA] px-2.5 py-1 rounded-full self-start sm:self-auto">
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
                    className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? "Saving..." : "Save Availability"}
                  </button>
                </form>
              )}
            </section>

            {/* Booked Sessions */}
            <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 sm:p-8">
              <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
                Upcoming Sessions
              </h2>
              {sessions.length === 0 ? (
                <div className="mt-4 py-8 text-center rounded-xl bg-[#F7F7F4]/70 border border-dashed border-[#E5E7E2]">
                  <p className="text-sm font-medium text-[#1E2421]">
                    No sessions booked yet
                  </p>
                  <p className="text-xs text-[#5C6660] mt-1">
                    Confirmed bookings from your public link will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-[#E5E7E2]">
                  {sessions.map((s) => (
                    <div
                      key={s._id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1E2421] truncate">
                          {s.clientName}
                        </p>
                        <p className="text-xs text-[#5C6660] truncate">
                          {s.clientEmail}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-2 text-xs font-medium text-[#176044] bg-[#E6F4EE] px-3 py-1.5 rounded-full self-start sm:self-auto shrink-0">
                        <span>{s.date}</span>
                        <span>·</span>
                        <span>
                          {s.startTime} – {s.endTime}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Schedule;

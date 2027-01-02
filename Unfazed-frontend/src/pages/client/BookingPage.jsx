import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

const getTodayDate = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const BookingPage = () => {
  const { slug } = useParams();
  const today = getTodayDate();
  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Scheduling & booking state
  const [selectedDate, setSelectedDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    notes: "",
  });
  const [bookingStatus, setBookingStatus] = useState({ type: "", message: "" });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Fetch therapist profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get(`/therapists/${slug}`);
        setTherapist(data.therapist);
        document.title = `${data.therapist.name} | Unfazed`;
      } catch {
        setError("Therapist profile not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [slug]);

  // Fetch available slots whenever date changes
  useEffect(() => {
    if (!slug || !selectedDate) return;
    const fetchSlots = async () => {
      setSlotsLoading(true);
      setSelectedSlot(null);
      setBookingStatus({ type: "", message: "" });
      try {
        const { data } = await axiosInstance.get(`/scheduling/${slug}/slots`, {
          params: { date: selectedDate },
        });
        setSlots(data.slots || []);
      } catch {
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };
    fetchSlots();
  }, [slug, selectedDate]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setBookingSubmitting(true);
    setBookingStatus({ type: "", message: "" });
    try {
      await axiosInstance.post(`/scheduling/${slug}/book`, {
        ...bookingForm,
        date: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
      });
      setBookingStatus({
        type: "success",
        message: `Session confirmed for ${selectedDate} at ${selectedSlot.startTime}.`,
      });
      setSlots((prev) =>
        prev.filter((s) => s.startTime !== selectedSlot.startTime),
      );
      setSelectedSlot(null);
      setBookingForm({
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        notes: "",
      });
    } catch (err) {
      setBookingStatus({
        type: "error",
        message: err.response?.data?.message || "Could not book slot.",
      });
    } finally {
      setBookingSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F4] flex flex-col items-center justify-center gap-3 text-[#5C6660]">
        <div className="w-6 h-6 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin" />
        <p className="text-sm">Loading profile...</p>
      </div>
    );
  }

  if (error || !therapist) {
    return (
      <div className="min-h-screen bg-[#F7F7F4] flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-8">
          <h1 className="font-serif text-2xl font-semibold text-[#1E2421]">
            Profile Not Found
          </h1>
          <p className="text-sm text-[#5C6660] mt-2">{error}</p>
          <Link
            to="/login"
            className="inline-block mt-6 bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors"
          >
            Go to Unfazed Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#1E2421]">
      {/* Minimal Client Header */}
      <header className="bg-white/90 backdrop-blur border-b border-[#E5E7E2]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#1E3A34] text-white flex items-center justify-center font-serif text-sm font-semibold">
              U
            </span>
            <span className="font-serif text-lg font-semibold text-[#1E3A34] tracking-tight">
              Unfazed
            </span>
          </div>
          <Link
            to={`/${slug}/portal`}
            className="inline-flex items-center gap-1.5 border border-[#E5E7E2] bg-white hover:bg-[#EBF1EE] hover:border-[#C9D8D0] text-[#1E3A34] rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors"
          >
            Client Portal
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {/* Hero */}
        <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-7 sm:p-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-[#1E3A34] text-white flex items-center justify-center font-serif text-3xl font-semibold shrink-0">
                {therapist.name?.charAt(0)?.toUpperCase() || "T"}
              </div>
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
                  {therapist.name}
                </h1>
                {therapist.headline && (
                  <p className="text-sm sm:text-base text-[#5C6660] mt-1">
                    {therapist.headline}
                  </p>
                )}
                {therapist.languages?.length > 0 && (
                  <p className="text-xs font-medium text-[#3F6A5A] mt-2">
                    Languages: {therapist.languages.join(" · ")}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Returning client callout */}
          <div className="mt-6 pt-5 border-t border-[#E5E7E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#5C6660]">
              Returning client? Access your shared notes, sessions, and private
              chat.
            </p>
            <Link
              to={`/${slug}/portal`}
              className="inline-flex items-center justify-center gap-1.5 bg-[#EBF1EE] hover:bg-[#DDE7E2] text-[#1E3A34] rounded-xl px-4 py-2 text-xs font-semibold transition-colors self-start sm:self-auto shrink-0"
            >
              Open Client Portal →
            </Link>
          </div>
        </section>

        {/* About */}
        <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-7 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
            About
          </h2>
          <p className="text-sm sm:text-[15px] text-[#5C6660] mt-3 leading-relaxed whitespace-pre-line">
            {therapist.bio || "No bio added yet."}
          </p>
        </section>

        {/* Specializations */}
        {therapist.specializations?.length > 0 && (
          <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-7 sm:p-8">
            <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
              Specializations
            </h2>
            <div className="flex flex-wrap gap-2 mt-4">
              {therapist.specializations.map((item) => (
                <span
                  key={item}
                  className="px-3.5 py-1.5 rounded-full bg-[#EBF1EE] text-[#1E3A34] text-xs font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Live Booking */}
        <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-7 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
            Book a Session
          </h2>
          <p className="text-sm text-[#5C6660] mt-1">
            Select a date and an available time slot that works for you.
          </p>

          <div className="mt-5">
            <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1.5">
              Choose a Date
            </label>
            <input
              type="date"
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
            />
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-2.5">
              Available Slots
            </p>
            {slotsLoading ? (
              <div className="flex items-center gap-2 text-sm text-[#5C6660] py-2">
                <span className="w-4 h-4 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin" />
                Loading slots...
              </div>
            ) : slots.length === 0 ? (
              <p className="text-sm text-[#5C6660] py-3 px-4 rounded-xl bg-[#F7F7F4] border border-dashed border-[#E5E7E2]">
                No slots available on this date. Please choose another day.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => {
                  const isSelected = selectedSlot?.startTime === slot.startTime;
                  return (
                    <button
                      key={slot.startTime}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#1E3A34] text-white border-[#1E3A34]"
                          : "bg-white text-[#1E2421] border-[#E5E7E2] hover:border-[#3F6A5A] hover:bg-[#EBF1EE]/60"
                      }`}
                    >
                      {slot.startTime} – {slot.endTime}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {bookingStatus.message && (
            <div
              className={`mt-5 p-3.5 rounded-xl text-sm border ${
                bookingStatus.type === "success"
                  ? "bg-[#E6F4EE] text-[#176044] border-[#CBE6D9]"
                  : "bg-[#FDECEC] text-[#9E2A2B] border-[#F5CECE]"
              }`}
            >
              {bookingStatus.message}
            </div>
          )}

          {selectedSlot && (
            <form
              onSubmit={handleBook}
              className="mt-6 pt-6 border-t border-[#E5E7E2] space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EBF1EE] text-[#1E3A34] text-xs font-semibold">
                <span>Selected:</span>
                <span>
                  {selectedDate} · {selectedSlot.startTime} –{" "}
                  {selectedSlot.endTime}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={bookingForm.clientName}
                  onChange={(e) =>
                    setBookingForm((p) => ({
                      ...p,
                      clientName: e.target.value,
                    }))
                  }
                  className="rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Your email"
                  value={bookingForm.clientEmail}
                  onChange={(e) =>
                    setBookingForm((p) => ({
                      ...p,
                      clientEmail: e.target.value,
                    }))
                  }
                  className="rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                />
              </div>
              <input
                type="tel"
                placeholder="Phone (optional)"
                value={bookingForm.clientPhone}
                onChange={(e) =>
                  setBookingForm((p) => ({ ...p, clientPhone: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
              />
              <textarea
                rows={2}
                placeholder="Notes for the therapist (optional)"
                value={bookingForm.notes}
                onChange={(e) =>
                  setBookingForm((p) => ({ ...p, notes: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2.5 text-sm text-[#1E2421] placeholder:text-[#5C6660]/60 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
              />
              <button
                type="submit"
                disabled={bookingSubmitting}
                className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
              >
                {bookingSubmitting ? "Confirming..." : "Confirm Booking"}
              </button>
            </form>
          )}
        </section>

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

export default BookingPage;

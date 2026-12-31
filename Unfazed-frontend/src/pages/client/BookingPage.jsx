import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

const BookingPage = () => {
  const { slug } = useParams();
  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Scheduling & booking state
  const [selectedDate, setSelectedDate] = useState("2027-01-04");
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
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading profile...
      </div>
    );
  }

  if (error || !therapist) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Profile Not Found</h1>
        <p className="text-slate-500 mt-2">{error}</p>
        <Link
          to="/login"
          className="mt-6 text-sm font-medium text-slate-900 underline"
        >
          Go to Unfazed Login
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Hero */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-slate-900 text-white flex items-center justify-center text-2xl font-bold shrink-0">
              {therapist.name?.charAt(0)?.toUpperCase() || "T"}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {therapist.name}
              </h1>
              {therapist.headline && (
                <p className="text-slate-600 mt-1">{therapist.headline}</p>
              )}
              {therapist.languages?.length > 0 && (
                <p className="text-xs text-slate-500 mt-2">
                  Languages: {therapist.languages.join(" · ")}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* About */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h2 className="text-lg font-semibold text-slate-900">About</h2>
          <p className="text-slate-600 mt-3 leading-relaxed">
            {therapist.bio || "No bio added yet."}
          </p>
        </section>

        {/* Specializations */}
        {therapist.specializations?.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            <h2 className="text-lg font-semibold text-slate-900">
              Specializations
            </h2>
            <div className="flex flex-wrap gap-2 mt-4">
              {therapist.specializations.map((item) => (
                <span
                  key={item}
                  className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-sm font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Live Booking */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h2 className="text-lg font-semibold text-slate-900">
            Book a Session
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Select a date and available time slot.
          </p>

          <div className="mt-5">
            <label className="block text-sm font-medium text-slate-700">
              Choose a Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="mt-5">
            <p className="text-sm font-medium text-slate-700 mb-2">
              Available Slots
            </p>
            {slotsLoading ? (
              <p className="text-sm text-slate-500">Loading slots...</p>
            ) : slots.length === 0 ? (
              <p className="text-sm text-slate-500">
                No slots available on this date.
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
                      className={`px-3 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-700 border-slate-300 hover:border-slate-900"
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
              className={`mt-5 p-3 rounded-lg text-sm border ${
                bookingStatus.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {bookingStatus.message}
            </div>
          )}

          {selectedSlot && (
            <form
              onSubmit={handleBook}
              className="mt-6 pt-6 border-t border-slate-200 space-y-4"
            >
              <p className="text-sm font-medium text-slate-800">
                Booking: {selectedDate} · {selectedSlot.startTime} –{" "}
                {selectedSlot.endTime}
              </p>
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
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                type="tel"
                placeholder="Phone (optional)"
                value={bookingForm.clientPhone}
                onChange={(e) =>
                  setBookingForm((p) => ({ ...p, clientPhone: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Notes for the therapist (optional)"
                value={bookingForm.notes}
                onChange={(e) =>
                  setBookingForm((p) => ({ ...p, notes: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={bookingSubmitting}
                className="rounded-lg bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {bookingSubmitting ? "Confirming..." : "Confirm Booking"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};

export default BookingPage;

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';

const BookingPage = () => {
  const { slug } = useParams();
  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get(`/therapists/${slug}`);
        setTherapist(data.therapist);
        document.title = `${data.therapist.name} | Unfazed`;
      } catch {
        setError('Therapist profile not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [slug]);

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
        <Link to="/login" className="mt-6 text-sm font-medium text-slate-900 underline">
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
              {therapist.name?.charAt(0)?.toUpperCase() || 'T'}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{therapist.name}</h1>
              {therapist.headline && (
                <p className="text-slate-600 mt-1">{therapist.headline}</p>
              )}
              {therapist.languages?.length > 0 && (
                <p className="text-xs text-slate-500 mt-2">
                  Languages: {therapist.languages.join(' · ')}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* About */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h2 className="text-lg font-semibold text-slate-900">About</h2>
          <p className="text-slate-600 mt-3 leading-relaxed">
            {therapist.bio || 'No bio added yet.'}
          </p>
        </section>

        {/* Specializations */}
        {therapist.specializations?.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            <h2 className="text-lg font-semibold text-slate-900">Specializations</h2>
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

        {/* Booking placeholder (wired up in Module 2) */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Book a Session</h2>
            <p className="text-sm text-slate-500 mt-1">
              Slot scheduling and availability picker arrive in Module 2.
            </p>
          </div>
          <button
            disabled
            className="rounded-lg bg-slate-200 text-slate-500 px-5 py-2.5 text-sm font-medium cursor-not-allowed"
          >
            Coming Soon
          </button>
        </section>
      </div>
    </div>
  );
};

export default BookingPage;
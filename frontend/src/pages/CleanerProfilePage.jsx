import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Star, MapPin, DollarSign, Clock, ArrowLeft, Calendar, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { LoadingPage } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function StarRating({ rating, size = 'md' }) {
  const sz = size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          className={`${sz} ${n <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
        />
      ))}
      <span className={`ml-1 ${size === 'lg' ? 'text-sm' : 'text-xs'} text-gray-500`}>{Number(rating).toFixed(1)}</span>
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <div className="border-b border-gray-100 last:border-0 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-sm font-semibold text-primary-700">
            {review.homeownerName[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{review.homeownerName}</p>
            <p className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
        </div>
        <StarRating rating={review.rating} />
      </div>
      {review.comment && (
        <p className="mt-3 text-sm text-gray-600">{review.comment}</p>
      )}
    </div>
  );
}

export default function CleanerProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cleaner, setCleaner] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [c, a] = await Promise.all([
          api.get(`/cleaners/${id}`),
          api.get(`/cleaners/${id}/availability`),
        ]);
        setCleaner(c.data);
        setAvailability(a.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  function handleBook() {
    if (!user) {
      navigate('/login', { state: { from: `/book/${id}` } });
    } else if (user.role !== 'homeowner') {
      alert('Only homeowners can book cleaners.');
    } else {
      navigate(`/book/${id}`);
    }
  }

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/" className="btn-secondary mt-4 inline-flex">Back to browse</Link>
      </div>
    </Layout>
  );
  if (!cleaner) return null;

  const avgRating = cleaner.rating || 0;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to browse
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile header */}
            <div className="card card-body">
              <div className="flex items-start gap-5">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-primary-100 shrink-0">
                  {cleaner.avatarUrl ? (
                    <img src={cleaner.avatarUrl} alt={cleaner.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-primary-400">
                      {cleaner.name[0]}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-bold text-gray-900">{cleaner.name}</h1>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    {cleaner.suburb && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        {cleaner.suburb}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      ${cleaner.hourlyRate}/hr
                    </span>
                  </div>
                  <div className="mt-2">
                    <StarRating rating={avgRating} size="lg" />
                  </div>
                </div>
              </div>
              {cleaner.bio && (
                <div className="mt-5 pt-5 border-t border-gray-100">
                  <h2 className="text-sm font-semibold text-gray-700 mb-2">About</h2>
                  <p className="text-sm text-gray-600 leading-relaxed">{cleaner.bio}</p>
                </div>
              )}
            </div>

            {/* Highlights */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Hourly rate', value: `$${cleaner.hourlyRate}`, icon: DollarSign },
                { label: 'Rating', value: avgRating > 0 ? `${Number(avgRating).toFixed(1)} / 5` : 'New', icon: Star },
                { label: 'Reviews', value: cleaner.reviews?.length || 0, icon: CheckCircle },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="card card-body text-center py-4">
                  <Icon className="w-5 h-5 text-primary-500 mx-auto mb-1" />
                  <p className="text-lg font-bold text-gray-900">{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>

            {/* Availability */}
            <div className="card card-body">
              <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary-500" />
                Availability
              </h2>
              {availability.length === 0 ? (
                <p className="text-sm text-gray-500">No availability set yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((day, i) => {
                    const slot = availability.find(a => a.dayOfWeek === i);
                    return (
                      <div
                        key={day}
                        className={`flex flex-col items-center px-3 py-2 rounded-lg text-xs font-medium ${
                          slot ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-50 text-gray-400 border border-gray-100'
                        }`}
                      >
                        <span>{day}</span>
                        {slot && <span className="mt-0.5 font-normal">{slot.startTime}–{slot.endTime}</span>}
                        {!slot && <span className="mt-0.5">Off</span>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="card card-body">
              <h2 className="text-base font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                Reviews ({cleaner.reviews?.length || 0})
              </h2>
              {!cleaner.reviews?.length ? (
                <EmptyState icon={Star} title="No reviews yet" description="Be the first to book and review this cleaner." />
              ) : (
                <div>
                  {cleaner.reviews.map(r => <ReviewCard key={r.id} review={r} />)}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar / Book card */}
          <div className="lg:col-span-1">
            <div className="card card-body sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900">Book {cleaner.name.split(' ')[0]}</h2>
              <div className="mt-3 space-y-2 text-sm text-gray-600">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span>Hourly rate</span>
                  <span className="font-semibold text-gray-900">${cleaner.hourlyRate}/hr</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span>Rating</span>
                  <StarRating rating={avgRating} />
                </div>
                {cleaner.suburb && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span>Location</span>
                    <span className="font-medium text-gray-900">{cleaner.suburb}</span>
                  </div>
                )}
              </div>
              <button onClick={handleBook} className="btn-primary w-full mt-5">
                <Calendar className="w-4 h-4 mr-2" />
                Book appointment
              </button>
              {!user && (
                <p className="mt-3 text-xs text-center text-gray-500">
                  You'll need to <Link to="/login" className="text-primary-600 hover:underline">sign in</Link> to book.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

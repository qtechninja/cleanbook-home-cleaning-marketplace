import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, MapPin, DollarSign, Search, SlidersHorizontal, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import { LoadingPage } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          className={`w-3.5 h-3.5 ${n <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
        />
      ))}
      <span className="text-xs text-gray-500 ml-1">{Number(rating).toFixed(1)}</span>
    </div>
  );
}

function CleanerCard({ cleaner }) {
  return (
    <Link
      to={`/cleaners/${cleaner.id}`}
      className="card hover:shadow-md hover:border-primary-200 transition-all duration-200 flex flex-col group"
    >
      <div className="relative h-48 bg-gradient-to-br from-primary-50 to-primary-100 rounded-t-xl overflow-hidden">
        {cleaner.avatarUrl ? (
          <img
            src={cleaner.avatarUrl}
            alt={cleaner.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl font-bold text-primary-300">{cleaner.name[0]}</span>
          </div>
        )}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 text-xs font-semibold text-primary-700">
          ${cleaner.hourlyRate}/hr
        </div>
      </div>
      <div className="card-body flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">{cleaner.name}</h3>
        </div>
        <div className="mt-1.5">
          <StarRating rating={cleaner.rating} />
        </div>
        {cleaner.suburb && (
          <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {cleaner.suburb}
          </div>
        )}
        {cleaner.bio && (
          <p className="mt-3 text-xs text-gray-600 line-clamp-2 flex-1">{cleaner.bio}</p>
        )}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-semibold text-primary-600">${cleaner.hourlyRate}/hr</span>
          <span className="text-xs text-primary-600 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
            View profile <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [cleaners, setCleaners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [suburb, setSuburb] = useState('');
  const [maxRate, setMaxRate] = useState('');
  const [minRating, setMinRating] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  async function fetchCleaners() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (suburb) params.set('suburb', suburb);
      if (maxRate) params.set('maxRate', maxRate);
      if (minRating) params.set('minRating', minRating);
      const res = await api.get(`/cleaners?${params}`);
      setCleaners(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchCleaners(); }, []);

  function handleSearch(e) {
    e.preventDefault();
    fetchCleaners();
  }

  function clearFilters() {
    setSuburb('');
    setMaxRate('');
    setMinRating('');
    setTimeout(fetchCleaners, 0);
  }

  const hasFilters = suburb || maxRate || minRating;

  return (
    <Layout>
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Trusted home cleaning marketplace
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Find your perfect home cleaner
            </h1>
            <p className="mt-4 text-lg text-primary-100">
              Browse verified local cleaners, check availability, and book with confidence.
            </p>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="mt-8 flex gap-3 max-w-xl">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by suburb..."
                value={suburb}
                onChange={e => setSuburb(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-0 text-gray-900 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
            <button type="submit" className="px-6 py-3 bg-white text-primary-700 font-semibold text-sm rounded-xl hover:bg-primary-50 transition-colors shadow-sm">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">
              {loading ? 'Loading...' : `${cleaners.length} cleaner${cleaners.length !== 1 ? 's' : ''} available`}
            </h2>
            {hasFilters && (
              <button onClick={clearFilters} className="text-xs text-primary-600 hover:underline font-medium">
                Clear filters
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(f => !f)}
            className="btn-secondary text-xs gap-2"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters {hasFilters ? '(active)' : ''}
          </button>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <form onSubmit={handleSearch} className="card card-body mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Max hourly rate ($)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 50"
                  value={maxRate}
                  onChange={e => setMaxRate(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Min rating</label>
                <select value={minRating} onChange={e => setMinRating(e.target.value)} className="input-field">
                  <option value="">Any rating</option>
                  <option value="4">4+ stars</option>
                  <option value="4.5">4.5+ stars</option>
                  <option value="4.8">4.8+ stars</option>
                </select>
              </div>
              <div className="flex items-end">
                <button type="submit" className="btn-primary w-full">Apply filters</button>
              </div>
            </div>
          </form>
        )}

        {/* Grid */}
        {loading ? (
          <LoadingPage />
        ) : error ? (
          <div className="card card-body text-center py-16">
            <p className="text-red-600 font-medium">{error}</p>
            <button onClick={fetchCleaners} className="btn-secondary mt-4 mx-auto">Try again</button>
          </div>
        ) : cleaners.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No cleaners found"
            description="Try adjusting your filters or search in a different suburb."
            action={<button onClick={clearFilters} className="btn-primary">Clear filters</button>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {cleaners.map(c => <CleanerCard key={c.id} cleaner={c} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}

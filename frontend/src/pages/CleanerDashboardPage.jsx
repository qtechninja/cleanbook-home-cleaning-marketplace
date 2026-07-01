import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, DollarSign, Clock, CheckCircle, XCircle, Briefcase } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import Layout from '../components/Layout';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function StatCard({ label, value, icon: Icon, color }) {
  const colors = {
    blue: 'bg-primary-50 text-primary-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
  };
  return (
    <div className="card card-body flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}

export default function CleanerDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    if (!user || user.role !== 'cleaner') { navigate('/login'); return; }
    fetchBookings();
  }, [user, navigate]);

  async function fetchBookings() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/bookings');
      setBookings(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(bookingId, status) {
    setUpdating(u => ({ ...u, [bookingId]: status }));
    try {
      const res = await api.patch(`/bookings/${bookingId}/status`, { status });
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: res.data.status } : b));
      toast(`Booking ${status}${status === 'approved' ? '!' : '.'}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUpdating(u => ({ ...u, [bookingId]: undefined }));
    }
  }

  const pending = bookings.filter(b => b.status === 'pending').length;
  const approved = bookings.filter(b => b.status === 'approved').length;
  const completed = bookings.filter(b => b.status === 'completed').length;
  const earnings = bookings.filter(b => b.paymentStatus === 'paid').reduce((s, b) => s + b.totalAmount, 0);

  if (loading) return <Layout><LoadingPage /></Layout>;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Cleaner Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your booking requests, {user?.name?.split(' ')[0]}!</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Pending requests" value={pending} icon={Clock} color="amber" />
          <StatCard label="Approved" value={approved} icon={CheckCircle} color="green" />
          <StatCard label="Completed" value={completed} icon={Briefcase} color="blue" />
          <StatCard label="Total earnings" value={`$${earnings.toFixed(0)}`} icon={DollarSign} color="purple" />
        </div>

        {/* Bookings */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Booking requests</h2>
            <span className="text-xs text-gray-500">{bookings.length} total</span>
          </div>

          {error ? (
            <div className="card-body text-center">
              <p className="text-red-600 text-sm">{error}</p>
              <button onClick={fetchBookings} className="btn-secondary mt-3">Retry</button>
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No bookings yet"
              description="Your booking requests will appear here when homeowners book you."
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Homeowner</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date & Time</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Duration</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {bookings.map(b => (
                      <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-600">
                              {b.homeownerName?.[0]}
                            </div>
                            <span className="font-medium text-gray-900">{b.homeownerName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{formatDate(b.scheduledAt)}</td>
                        <td className="px-6 py-4 text-gray-600">{b.durationHours}h</td>
                        <td className="px-6 py-4 font-semibold text-gray-900">${b.totalAmount}</td>
                        <td className="px-6 py-4">
                          <Badge variant={b.status}>{b.status.charAt(0).toUpperCase() + b.status.slice(1)}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={b.paymentStatus}>{b.paymentStatus.charAt(0).toUpperCase() + b.paymentStatus.slice(1)}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          {b.status === 'pending' && (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => updateStatus(b.id, 'approved')}
                                disabled={!!updating[b.id]}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                              >
                                {updating[b.id] === 'approved' ? <LoadingSpinner size="sm" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                Approve
                              </button>
                              <button
                                onClick={() => updateStatus(b.id, 'rejected')}
                                disabled={!!updating[b.id]}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50"
                              >
                                {updating[b.id] === 'rejected' ? <LoadingSpinner size="sm" /> : <XCircle className="w-3.5 h-3.5" />}
                                Reject
                              </button>
                            </div>
                          )}
                          {b.status !== 'pending' && (
                            <span className="text-xs text-gray-400 text-right block">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-gray-100">
                {bookings.map(b => (
                  <div key={b.id} className="px-4 py-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-600">
                          {b.homeownerName?.[0]}
                        </div>
                        <span className="font-medium text-gray-900 text-sm">{b.homeownerName}</span>
                      </div>
                      <span className="font-bold text-gray-900">${b.totalAmount}</span>
                    </div>
                    <p className="text-xs text-gray-500">{formatDate(b.scheduledAt)} · {b.durationHours}h</p>
                    <div className="flex items-center gap-2">
                      <Badge variant={b.status}>{b.status.charAt(0).toUpperCase() + b.status.slice(1)}</Badge>
                      <Badge variant={b.paymentStatus}>{b.paymentStatus.charAt(0).toUpperCase() + b.paymentStatus.slice(1)}</Badge>
                    </div>
                    {b.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStatus(b.id, 'approved')}
                          disabled={!!updating[b.id]}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => updateStatus(b.id, 'rejected')}
                          disabled={!!updating[b.id]}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}

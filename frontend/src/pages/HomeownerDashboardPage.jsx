import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, DollarSign, Clock, CheckCircle, CreditCard, Search, Home } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import Layout from '../components/Layout';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';
import Input from '../components/ui/Input';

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

export default function HomeownerDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Payment modal
  const [payBooking, setPayBooking] = useState(null);
  const [card, setCard] = useState({ number: '4242 4242 4242 4242', holder: user?.name || '', expiry: '12/28', cvv: '123' });
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'homeowner') { navigate('/login'); return; }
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

  async function handlePay(e) {
    e.preventDefault();
    if (!payBooking) return;
    setPaying(true);
    try {
      const res = await api.post('/payments/checkout', {
        bookingId: payBooking.id,
        cardNumber: card.number,
      });
      setReceipt(res.data);
      setBookings(prev => prev.map(b => b.id === payBooking.id ? { ...b, paymentStatus: 'paid' } : b));
      toast('Payment successful!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPaying(false);
    }
  }

  function closePayModal() {
    setPayBooking(null);
    setReceipt(null);
  }

  const total = bookings.length;
  const upcoming = bookings.filter(b => b.status === 'approved' && new Date(b.scheduledAt) > new Date()).length;
  const spent = bookings.filter(b => b.paymentStatus === 'paid').reduce((s, b) => s + b.totalAmount, 0);
  const pending = bookings.filter(b => b.status === 'pending').length;

  if (loading) return <Layout><LoadingPage /></Layout>;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Welcome back, {user?.name?.split(' ')[0]}!</p>
          </div>
          <Link to="/" className="btn-primary gap-2">
            <Search className="w-4 h-4" />
            Find cleaners
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total bookings" value={total} icon={Calendar} color="blue" />
          <StatCard label="Upcoming" value={upcoming} icon={Clock} color="green" />
          <StatCard label="Pending approval" value={pending} icon={CheckCircle} color="amber" />
          <StatCard label="Total spent" value={`$${spent.toFixed(0)}`} icon={DollarSign} color="purple" />
        </div>

        {/* Bookings */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">My bookings</h2>
          </div>

          {error ? (
            <div className="card-body text-center">
              <p className="text-red-600 text-sm">{error}</p>
              <button onClick={fetchBookings} className="btn-secondary mt-3">Retry</button>
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={Home}
              title="No bookings yet"
              description="Browse cleaners and book your first appointment."
              action={<Link to="/" className="btn-primary">Browse cleaners</Link>}
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {bookings.map(b => (
                <div key={b.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-primary-100 shrink-0">
                      {b.cleanerAvatar ? (
                        <img src={b.cleanerAvatar} alt={b.cleanerName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm font-bold text-primary-400">
                          {b.cleanerName?.[0]}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{b.cleanerName}</p>
                      <p className="text-xs text-gray-500">{formatDate(b.scheduledAt)} · {b.durationHours}h</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={b.status}>{b.status.charAt(0).toUpperCase() + b.status.slice(1)}</Badge>
                    <Badge variant={b.paymentStatus}>{b.paymentStatus.charAt(0).toUpperCase() + b.paymentStatus.slice(1)}</Badge>
                    <span className="text-sm font-semibold text-gray-900 min-w-[60px] text-right">${b.totalAmount}</span>
                    {b.status === 'approved' && b.paymentStatus === 'unpaid' && (
                      <button
                        onClick={() => { setPayBooking(b); setReceipt(null); }}
                        className="btn-primary text-xs px-3 py-1.5 gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        Pay now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      <Modal open={!!payBooking} onClose={closePayModal} title={receipt ? 'Payment successful!' : 'Pay for booking'} size="sm">
        {receipt ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Payment confirmed!</h3>
            <div className="mt-4 bg-gray-50 rounded-xl p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Receipt</span>
                <span className="font-mono text-xs font-medium">{receipt.receiptId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount</span>
                <span className="font-semibold">${receipt.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Card</span>
                <span>•••• {receipt.last4}</span>
              </div>
            </div>
            <button onClick={closePayModal} className="btn-primary w-full mt-5">Done</button>
          </div>
        ) : (
          <div>
            {payBooking && (
              <div className="bg-primary-50 rounded-xl p-3 mb-5 flex items-center justify-between text-sm">
                <div>
                  <p className="text-primary-700 font-medium">{payBooking.cleanerName}</p>
                  <p className="text-xs text-primary-500">{formatDate(payBooking.scheduledAt)}</p>
                </div>
                <span className="text-primary-800 font-bold text-lg">${payBooking.totalAmount}</span>
              </div>
            )}
            <form onSubmit={handlePay} className="space-y-4">
              <Input label="Card number" value={card.number} onChange={e => setCard(c => ({ ...c, number: e.target.value }))} placeholder="4242 4242 4242 4242" maxLength={19} />
              <Input label="Cardholder name" value={card.holder} onChange={e => setCard(c => ({ ...c, holder: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Expiry" value={card.expiry} onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))} placeholder="MM/YY" maxLength={5} />
                <Input label="CVV" value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: e.target.value }))} type="password" maxLength={4} />
              </div>
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" /> Mock payment — no real charge.
              </p>
              <button type="submit" disabled={paying} className="btn-primary w-full">
                {paying ? <LoadingSpinner size="sm" className="mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />}
                {paying ? 'Processing...' : `Pay $${payBooking?.totalAmount}`}
              </button>
            </form>
          </div>
        )}
      </Modal>
    </Layout>
  );
}

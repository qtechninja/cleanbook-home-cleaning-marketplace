import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, DollarSign, CreditCard, CheckCircle, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import Layout from '../components/Layout';
import Modal from '../components/ui/Modal';
import { LoadingPage, LoadingSpinner } from '../components/ui/Loading';
import Input from '../components/ui/Input';

const HOURS = [1, 2, 3, 4, 5, 6, 8];
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function minBookingDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export default function BookAppointmentPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [cleaner, setCleaner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState(2);
  const [formErrors, setFormErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState(null);

  // Payment modal state
  const [payModal, setPayModal] = useState(false);
  const [card, setCard] = useState({ number: '4242 4242 4242 4242', holder: user?.name || '', expiry: '12/28', cvv: '123' });
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'homeowner') {
      navigate('/login');
      return;
    }
    api.get(`/cleaners/${id}`)
      .then(res => setCleaner(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, user, navigate]);

  const totalAmount = cleaner ? Math.round(cleaner.hourlyRate * duration * 100) / 100 : 0;

  function validate() {
    const e = {};
    if (!date) e.date = 'Please select a date';
    if (!time) e.time = 'Please select a time';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setFormErrors(e2); return; }

    const scheduledAt = new Date(`${date}T${time}:00`).toISOString();
    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        cleanerId: Number(id),
        scheduledAt,
        durationHours: duration,
      });
      setBooking(res.data);
      setPayModal(true);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePay(e) {
    e.preventDefault();
    if (!booking) return;
    setPaying(true);
    try {
      const res = await api.post('/payments/checkout', {
        bookingId: booking.id,
        cardNumber: card.number,
      });
      setReceipt(res.data);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPaying(false);
    }
  }

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error || !cleaner) return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <p className="text-red-600">{error || 'Cleaner not found'}</p>
        <Link to="/" className="btn-secondary mt-4 inline-flex">Back to browse</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to={`/cleaners/${id}`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to profile
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Book an appointment</h1>
        <p className="text-sm text-gray-600 mb-8">with {cleaner.name}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Form */}
          <div className="md:col-span-2 space-y-6">
            <div className="card card-body">
              <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary-500" />
                Choose a date & time
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  id="date"
                  label="Date"
                  type="date"
                  min={minBookingDate()}
                  value={date}
                  onChange={e => { setDate(e.target.value); setFormErrors(f => ({ ...f, date: undefined })); }}
                  error={formErrors.date}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start time</label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {TIME_SLOTS.map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => { setTime(slot); setFormErrors(f => ({ ...f, time: undefined })); }}
                        className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                          time === slot
                            ? 'bg-primary-600 text-white border-primary-600'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  {formErrors.time && <p className="mt-1.5 text-xs text-red-600">{formErrors.time}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                  <div className="flex flex-wrap gap-2">
                    {HOURS.map(h => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setDuration(h)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                          duration === h
                            ? 'bg-primary-600 text-white border-primary-600'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                        }`}
                      >
                        {h}h
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? <LoadingSpinner size="sm" className="mr-2" /> : null}
                  {submitting ? 'Creating booking...' : 'Confirm booking'}
                </button>
              </form>
            </div>
          </div>

          {/* Summary card */}
          <div className="md:col-span-1">
            <div className="card card-body sticky top-24">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-primary-100 shrink-0">
                  {cleaner.avatarUrl ? (
                    <img src={cleaner.avatarUrl} alt={cleaner.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-primary-400">{cleaner.name[0]}</div>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{cleaner.name}</p>
                  <p className="text-xs text-gray-500">{cleaner.suburb}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-gray-600 border-t border-gray-100 pt-4">
                {date && (
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                    <span className="text-xs">{formatDate(date)}</span>
                  </div>
                )}
                {time && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-xs">{time} · {duration} hour{duration !== 1 ? 's' : ''}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-3">
                  <span className="text-xs text-gray-500">${cleaner.hourlyRate}/hr × {duration}h</span>
                  <span className="text-lg font-bold text-gray-900">${totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal open={payModal} onClose={() => !receipt && setPayModal(false)} title={receipt ? 'Payment successful!' : 'Complete payment'} size="sm">
        {receipt ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Booking confirmed!</h3>
            <p className="mt-1 text-sm text-gray-600">Your payment was processed successfully.</p>
            <div className="mt-5 bg-gray-50 rounded-xl p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Receipt ID</span>
                <span className="font-mono text-xs font-medium text-gray-900">{receipt.receiptId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount paid</span>
                <span className="font-semibold text-gray-900">${receipt.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Card</span>
                <span className="text-gray-900">•••• {receipt.last4}</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/dashboard/homeowner')}
              className="btn-primary w-full mt-5"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              View my bookings
            </button>
          </div>
        ) : (
          <div>
            <div className="bg-primary-50 rounded-xl p-3 mb-5 flex items-center justify-between text-sm">
              <span className="text-primary-700 font-medium">Total due</span>
              <span className="text-primary-800 font-bold text-lg">${totalAmount}</span>
            </div>
            <form onSubmit={handlePay} className="space-y-4">
              <Input
                id="card-number"
                label="Card number"
                value={card.number}
                onChange={e => setCard(c => ({ ...c, number: e.target.value }))}
                placeholder="4242 4242 4242 4242"
                maxLength={19}
              />
              <Input
                id="card-holder"
                label="Cardholder name"
                value={card.holder}
                onChange={e => setCard(c => ({ ...c, holder: e.target.value }))}
                placeholder="Jane Smith"
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="expiry"
                  label="Expiry"
                  value={card.expiry}
                  onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))}
                  placeholder="MM/YY"
                  maxLength={5}
                />
                <Input
                  id="cvv"
                  label="CVV"
                  value={card.cvv}
                  onChange={e => setCard(c => ({ ...c, cvv: e.target.value }))}
                  placeholder="123"
                  maxLength={4}
                  type="password"
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                This is a mock payment — no real charge will occur.
              </div>
              <button type="submit" disabled={paying} className="btn-primary w-full">
                {paying ? <LoadingSpinner size="sm" className="mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />}
                {paying ? 'Processing...' : `Pay $${totalAmount}`}
              </button>
            </form>
          </div>
        )}
      </Modal>
    </Layout>
  );
}

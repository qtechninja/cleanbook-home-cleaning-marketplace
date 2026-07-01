import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Home, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import Input from '../components/ui/Input';
import { LoadingSpinner } from '../components/ui/Loading';

export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!form.role) e.role = 'Please select a role';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setLoading(true);
    try {
      const user = await register(form.name.trim(), form.email, form.password, form.role);
      toast('Account created! Welcome to CleanBook.');
      navigate(user.role === 'cleaner' ? '/dashboard/cleaner' : '/');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function setField(key, val) {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }));
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-primary-600">
            <Sparkles className="w-7 h-7" />
            CleanBook
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="mt-2 text-sm text-gray-600">Join thousands of homeowners and cleaners</p>
        </div>

        <div className="card card-body">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              id="name"
              label="Full name"
              type="text"
              placeholder="Jane Smith"
              value={form.name}
              onChange={e => setField('name', e.target.value)}
              error={errors.name}
              autoComplete="name"
            />
            <Input
              id="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setField('email', e.target.value)}
              error={errors.email}
              autoComplete="email"
            />
            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={e => setField('password', e.target.value)}
              error={errors.password}
              autoComplete="new-password"
            />

            <div>
              <p className="block text-sm font-medium text-gray-700 mb-2">I am a...</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'homeowner', label: 'Homeowner', icon: Home, desc: 'Book cleaners' },
                  { value: 'cleaner', label: 'Cleaner', icon: Briefcase, desc: 'Accept bookings' },
                ].map(({ value, label, icon: Icon, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setField('role', value)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-sm font-medium transition-all ${
                      form.role === value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                    <span>{label}</span>
                    <span className={`text-xs font-normal ${form.role === value ? 'text-primary-500' : 'text-gray-400'}`}>{desc}</span>
                  </button>
                ))}
              </div>
              {errors.role && <p className="mt-1.5 text-xs text-red-600">{errors.role}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? <LoadingSpinner size="sm" className="mr-2" /> : null}
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

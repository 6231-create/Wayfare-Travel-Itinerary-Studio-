import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, Compass, Briefcase, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import TravelImage from '../components/TravelImage';

const DEMO_ACCOUNTS = [
  { label: 'Traveller (Ananya)', email: 'ananya@travel.dev', pass: 'Traveller@123', icon: Compass },
  { label: 'Travel Partner (Kabir)', email: 'partner@horizonstays.dev', pass: 'Partner@123', icon: Briefcase },
  { label: 'Admin', email: 'admin@wayfare.dev', pass: 'Admin@123', icon: ShieldCheck },
];

export default function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(location.state?.from?.pathname || getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[26px] border border-[#E5DFD5] bg-white shadow-xl lg:grid-cols-12">
        <div className="hidden flex-col justify-between border-r border-[#E5DFD5] bg-gradient-to-br from-[#E2EFEA] via-[#FAF7F2] to-[#FCECE6] p-10 lg:col-span-6 lg:flex">
          <div>
            <span className="inline-block rounded-full border border-[#E5DFD5] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E06D44]">
              Wayfare Member Portal
            </span>
            <h2 className="mt-4 font-editorial text-4xl font-bold leading-tight text-[#12352D]">
              Pick up your next <span className="italic text-[#E06D44]">adventure</span> right
              where you left off.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5A6B65]">
              Access your day-by-day itineraries, booking confirmations, saved destinations, or
              partner booking queue.
            </p>
          </div>

          <div className="my-6 overflow-hidden rounded-[20px] border border-[#E5DFD5] bg-white">
            <TravelImage
              src="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1000&q=80"
              alt="Santorini coastline"
              className="h-52 w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E06D44]">Sign In</p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-[#12352D]">
            Welcome back to Wayfare
          </h1>

          {error && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-3 text-sm outline-none focus:border-[#12352D] focus:bg-white"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-[#5A6B65]">Password</label>
                <Link to="/forgot-password" className="text-xs font-bold text-[#E06D44] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-3 text-sm outline-none focus:border-[#12352D] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-[#E5DFD5] pt-5">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#5A6B65]">
              Quick Fill Demo Accounts
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      setError('');
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] px-3.5 py-2.5 text-left transition hover:border-[#12352D] hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#E06D44]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#12352D]">{acc.label}</p>
                        <p className="text-[11px] text-[#5A6B65]">{acc.email}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#5A6B65]" />
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-[#5A6B65]">
            New to Wayfare?{' '}
            <Link to="/register" className="font-bold text-[#12352D] underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

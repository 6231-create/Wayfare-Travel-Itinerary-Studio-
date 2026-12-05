import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Compass } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('traveller');
  const [name, setName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        agencyName: role === 'provider' ? agencyName.trim() : undefined,
      });
      toast.success('Welcome to Wayfare!');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-xl items-center px-4 py-12">
      <div className="w-full rounded-[26px] border border-[#E5DFD5] bg-white p-8 shadow-xl sm:p-10">
        <p className="text-xs font-bold uppercase tracking-wider text-[#E06D44]">Join Wayfare</p>
        <h1 className="mt-1 font-editorial text-3xl font-bold text-[#12352D]">
          Create your travel account
        </h1>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'traveller', label: 'Traveller', desc: 'Plan trips & book stays', icon: Compass },
              { value: 'provider', label: 'Travel Partner', desc: 'List packages & host', icon: Briefcase },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = role === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRole(opt.value)}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    active ? 'border-[#12352D] bg-[#E2EFEA]/60' : 'border-[#E5DFD5] bg-[#FAF7F2]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-[#E06D44]' : 'text-[#5A6B65]'}`} />
                  <p className="mt-1.5 text-xs font-extrabold text-[#12352D]">{opt.label}</p>
                  <p className="text-[11px] text-[#5A6B65]">{opt.desc}</p>
                </button>
              );
            })}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white"
            />
          </div>

          {role === 'provider' && (
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Agency / Hospitality Brand Name
              </label>
              <input
                type="text"
                required
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="e.g. Horizon Boutique Escapes"
                className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-coral flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
          >
            {submitting ? 'Creating Account...' : 'Create Free Account'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5A6B65]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#12352D] underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

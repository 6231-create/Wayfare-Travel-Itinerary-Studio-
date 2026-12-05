import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setDemoCode(data.demoResetCode || '');
      toast.success(data.message);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to generate reset code');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { email, resetCode, newPassword });
      toast.success(data.message);
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-[24px] border border-[#E5DFD5] bg-white p-8 shadow-xl">
        <h1 className="font-editorial text-3xl font-bold text-[#12352D]">Reset Password</h1>

        {step === 1 && (
          <form onSubmit={handleRequestCode} className="mt-5 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter registered email"
              className={inputCls}
            />
            <button type="submit" disabled={loading} className="btn-primary w-full rounded-full py-3 text-sm">
              {loading ? 'Sending...' : 'Generate Reset Code'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            {demoCode && (
              <div className="rounded-xl border border-[#B7D8CD] bg-[#E2EFEA] p-3 text-xs font-bold text-[#12352D]">
                Demo Reset Code: {demoCode}
              </div>
            )}
            <input
              type="text"
              required
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              placeholder="Enter 6-char reset code"
              className={inputCls}
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (6+ chars)"
              className={inputCls}
            />
            <button type="submit" disabled={loading} className="btn-coral w-full rounded-full py-3 text-sm">
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#5A6B65]">Password updated cleanly!</p>
            <Link to="/login" className="btn-primary block rounded-full py-3 text-center text-sm">
              Back to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

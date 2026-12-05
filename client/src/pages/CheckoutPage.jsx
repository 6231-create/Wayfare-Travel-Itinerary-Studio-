import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import TravelImage from '../components/TravelImage';
import { formatINR } from '../utils/formatters';

function SandboxQrSvg() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-44 w-44 rounded-xl border border-[#E5DFD5] bg-white p-3"
      aria-label="Sandbox UPI QR Code"
    >
      <rect x="6" y="6" width="32" height="32" rx="4" fill="none" stroke="#12352D" strokeWidth="6" />
      <rect x="15" y="15" width="14" height="14" rx="2" fill="#E06D44" />
      <rect x="82" y="6" width="32" height="32" rx="4" fill="none" stroke="#12352D" strokeWidth="6" />
      <rect x="91" y="15" width="14" height="14" rx="2" fill="#12352D" />
      <rect x="6" y="82" width="32" height="32" rx="4" fill="none" stroke="#12352D" strokeWidth="6" />
      <rect x="15" y="91" width="14" height="14" rx="2" fill="#12352D" />
      <rect x="48" y="10" width="8" height="8" fill="#12352D" />
      <rect x="62" y="10" width="8" height="8" fill="#12352D" />
      <rect x="48" y="24" width="14" height="8" fill="#E06D44" />
      <rect x="10" y="48" width="10" height="8" fill="#12352D" />
      <rect x="26" y="48" width="14" height="8" fill="#12352D" />
      <rect x="48" y="46" width="24" height="24" rx="4" fill="#12352D" />
      <rect x="54" y="52" width="12" height="12" rx="2" fill="#FAF7F2" />
      <rect x="80" y="48" width="12" height="8" fill="#12352D" />
      <rect x="98" y="48" width="14" height="14" fill="#E06D44" />
      <rect x="10" y="64" width="14" height="8" fill="#12352D" />
      <rect x="30" y="64" width="10" height="8" fill="#12352D" />
      <rect x="80" y="66" width="10" height="10" fill="#12352D" />
      <rect x="48" y="82" width="10" height="12" fill="#12352D" />
      <rect x="64" y="82" width="14" height="8" fill="#E06D44" />
      <rect x="86" y="82" width="24" height="10" fill="#12352D" />
      <rect x="48" y="102" width="22" height="10" fill="#12352D" />
      <rect x="78" y="100" width="14" height="12" fill="#12352D" />
      <rect x="98" y="98" width="14" height="14" fill="#E06D44" />
    </svg>
  );
}

export default function CheckoutPage() {
  const { packageId } = useParams();
  const navigate = useNavigate();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [startDate, setStartDate] = useState(
    new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0]
  );
  const [travellers, setTravellers] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState('sandbox_upi');
  const [specialRequests, setSpecialRequests] = useState('');

  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [scanStage, setScanStage] = useState('ready'); // ready | verifying | done
  const [demoOtp, setDemoOtp] = useState('482910');

  useEffect(() => {
    const loadPkg = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/packages/${packageId}`);
        setPkg(data.package);
      } catch {
        toast.error('Package not found');
      } finally {
        setLoading(false);
      }
    };
    loadPkg();
  }, [packageId]);

  const openPaymentSimulator = (e) => {
    e.preventDefault();
    if (!startDate) {
      toast.error('Please pick a departure date.');
      return;
    }
    setScanStage('ready');
    setGatewayOpen(true);
  };

  const confirmSandboxPayment = async () => {
    if (paymentMethod === 'sandbox_card' && demoOtp.trim().length < 4) {
      toast.error('Enter the 6-digit Sandbox OTP shown below.');
      return;
    }

    setScanStage('verifying');
    setSubmitting(true);

    try {
      await new Promise((r) => setTimeout(r, 900));
      const { data } = await api.post('/bookings', {
        packageId: pkg._id,
        startDate,
        travellers,
        paymentMethod,
        specialRequests,
      });
      setScanStage('done');
      toast.success(data.message);
      setTimeout(() => {
        navigate(`/bookings/${data.booking._id}`);
      }, 450);
    } catch (err) {
      setScanStage('ready');
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="skeleton h-80 rounded-[24px]" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Link to="/packages" className="btn-primary rounded-full px-6 py-2.5 text-sm">
          ← Browse Packages
        </Link>
      </div>
    );
  }

  const totalAmount = pkg.price * travellers;
  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#12352D] outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link
          to={`/packages/${pkg._id}`}
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#5A6B65] hover:border-[#12352D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Package
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={openPaymentSimulator}
            className="space-y-6 rounded-[24px] border border-[#E5DFD5] bg-white p-6 sm:p-8 lg:col-span-7"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E06D44]">
                Booking &amp; Sandbox Checkout
              </p>
              <h1 className="mt-1 font-editorial text-3xl font-bold text-[#12352D]">
                Complete Your Trip Request
              </h1>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                  Departure Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                  Number of Travellers (Max {pkg.capacity})
                </label>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#5A6B65]" />
                  <input
                    type="number"
                    min={1}
                    max={pkg.capacity}
                    value={travellers}
                    onChange={(e) =>
                      setTravellers(Math.min(pkg.capacity, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Special Requests (Optional)
              </label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Dietary needs, room preference, airport pickup notes..."
                className={inputCls}
              />
            </div>

            <div className="rounded-2xl border border-[#BEE0F5] bg-[#E6F2FA]/60 p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0C5A8A]">
                <ShieldCheck className="h-4 w-4" />
                Sandbox Payment Simulation (No Real Card Charged)
              </div>
              <p className="mt-1 text-xs text-[#5A6B65]">
                Select a simulated payment method to open the Sandbox QR Scanner or Test Card
                authorization modal.
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('sandbox_upi')}
                  className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-xs font-bold transition ${
                    paymentMethod === 'sandbox_upi'
                      ? 'border-[#12352D] bg-white text-[#12352D] shadow-xs'
                      : 'border-[#E5DFD5] bg-white/70 text-[#5A6B65]'
                  }`}
                >
                  <QrCode className="h-4 w-4 text-[#E06D44]" />
                  Scan &amp; Pay (Sandbox UPI QR)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('sandbox_card')}
                  className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-xs font-bold transition ${
                    paymentMethod === 'sandbox_card'
                      ? 'border-[#12352D] bg-white text-[#12352D] shadow-xs'
                      : 'border-[#E5DFD5] bg-white/70 text-[#5A6B65]'
                  }`}
                >
                  <CreditCard className="h-4 w-4 text-[#12352D]" />
                  Test Card (Visa **** 4242)
                </button>
              </div>
            </div>

            <button type="submit" className="btn-coral w-full rounded-full py-3.5 text-sm">
              Proceed to {paymentMethod === 'sandbox_upi' ? 'UPI QR Scanner' : 'Test Card Auth'} ·{' '}
              {formatINR(totalAmount)}
            </button>
          </form>

          {/* Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-[24px] border border-[#E5DFD5] bg-white p-6">
              <TravelImage
                src={pkg.images?.[0] || pkg.destinationId?.images?.[0]}
                alt={pkg.title}
                className="h-44 w-full rounded-2xl object-cover"
              />
              <h2 className="mt-4 font-editorial text-2xl font-bold text-[#12352D]">{pkg.title}</h2>
              <p className="text-xs font-semibold text-[#5A6B65]">
                {pkg.destinationId?.name}, {pkg.destinationId?.country} · {pkg.durationDays} Days
              </p>

              <div className="mt-5 space-y-2.5 border-t border-[#E5DFD5] pt-4 text-sm">
                <div className="flex justify-between text-[#5A6B65]">
                  <span>
                    {formatINR(pkg.price)} × {travellers} traveller{travellers === 1 ? '' : 's'}
                  </span>
                  <span className="font-bold text-[#12352D]">{formatINR(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-[#5A6B65]">
                  <span>Sandbox Service Fee</span>
                  <span className="font-bold text-emerald-700">₹0 (Included)</span>
                </div>
                <div className="flex justify-between border-t border-[#E5DFD5] pt-3 text-base font-extrabold text-[#12352D]">
                  <span>Total (Test Payment)</span>
                  <span className="font-editorial text-2xl">{formatINR(totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Sandbox Payment Modal (QR Scanner / Test Card 3DS) */}
      {gatewayOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12352D]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[26px] border border-[#E5DFD5] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-3.5">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F2FA] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0C5A8A]">
                  <ShieldCheck className="h-3 w-3" /> Sandbox Test Mode
                </span>
                <h3 className="mt-1 font-editorial text-2xl font-bold text-[#12352D]">
                  {paymentMethod === 'sandbox_upi'
                    ? 'Scan & Pay via UPI'
                    : 'Test Card Authorization'}
                </h3>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setGatewayOpen(false)}
                className="rounded-full p-1.5 text-[#5A6B65] hover:bg-[#FAF7F2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              {scanStage === 'done' ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                  <p className="mt-3 font-editorial text-2xl font-bold text-[#12352D]">
                    Sandbox Payment Verified!
                  </p>
                  <p className="mt-1 text-xs text-[#5A6B65]">
                    Redirecting to your booking receipt...
                  </p>
                </div>
              ) : paymentMethod === 'sandbox_upi' ? (
                <div className="flex flex-col items-center text-center">
                  <div className="relative flex flex-col items-center rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-5">
                    <SandboxQrSvg />
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#12352D]">
                      <Smartphone className="h-3.5 w-3.5 text-[#E06D44]" />
                      UPI ID: wayfare.sandbox@okaxis
                    </div>
                    <p className="mt-1 font-editorial text-2xl font-bold text-[#12352D]">
                      {formatINR(totalAmount)}
                    </p>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#5A6B65]">
                    Scan this simulated QR with your demo flow, then click below to confirm your
                    sandbox payment. No real money is deducted.
                  </p>
                  <div className="mt-5 flex w-full gap-2.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setGatewayOpen(false)}
                      className="btn-secondary flex-1 rounded-full py-2.5 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={confirmSandboxPayment}
                      className="btn-coral flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs disabled:opacity-70"
                    >
                      {scanStage === 'verifying' ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Verifying Scan...
                        </>
                      ) : (
                        'Simulate Scan & Pay'
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-gradient-to-br from-[#12352D] to-[#1D4E42] p-5 text-[#FAF7F2]">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">
                      Sandbox Visa Test Card (No Real Card Stored)
                    </p>
                    <p className="mt-3 font-mono text-lg tracking-widest">•••• •••• •••• 4242</p>
                    <div className="mt-3 flex justify-between text-xs text-white/80">
                      <span>EXP 12/29</span>
                      <span className="font-bold text-white">{formatINR(totalAmount)}</span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                      Simulated 3DS OTP (Demo Code: 482910)
                    </label>
                    <input
                      type="text"
                      value={demoOtp}
                      onChange={(e) => setDemoOtp(e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setGatewayOpen(false)}
                      className="btn-secondary flex-1 rounded-full py-2.5 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={confirmSandboxPayment}
                      className="btn-coral flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs disabled:opacity-70"
                    >
                      {scanStage === 'verifying' ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Authorizing...
                        </>
                      ) : (
                        `Authorize ${formatINR(totalAmount)} (Test)`
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

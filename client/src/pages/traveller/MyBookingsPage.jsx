import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import { formatDate, formatINR } from '../../utils/formatters';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const loadBookings = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/bookings/my');
        setBookings(data.bookings || []);
      } catch {
        toast.error('Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };
    loadBookings();
  }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.patch(`/bookings/${cancelTarget._id}/cancel`);
      toast.success(data.message);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === cancelTarget._id
            ? { ...b, status: 'cancelled', paymentStatus: 'refunded' }
            : b
        )
      );
      setCancelTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  const filtered = statusFilter ? bookings.filter((b) => b.status === statusFilter) : bookings;

  return (
    <DashboardLayout
      title="My Bookings"
      subtitle="View booking references, test payment receipts, and manage cancellations."
      actions={
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2 text-xs font-bold text-[#12352D]"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="rejected">Rejected</option>
        </select>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[22px]" />
      ) : filtered.length === 0 ? (
        <div className="wayfare-card p-12 text-center">
          <p className="text-sm text-[#5A6B65]">No bookings match your selection.</p>
          <Link to="/packages" className="btn-coral mt-4 inline-block rounded-full px-5 py-2 text-xs">
            Explore Packages →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <div
              key={b._id}
              className="wayfare-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/bookings/${b._id}`}
                    className="text-base font-extrabold text-[#12352D] hover:text-[#E06D44]"
                  >
                    {b.packageId?.title}
                  </Link>
                  <StatusBadge status={b.status} />
                  <StatusBadge status={b.paymentStatus} />
                </div>
                <p className="mt-1 text-xs font-semibold text-[#5A6B65]">
                  Ref: <strong className="text-[#12352D]">{b.bookingRef}</strong> ·{' '}
                  {b.packageId?.destinationId?.name} · {formatDate(b.dates?.startDate)} –{' '}
                  {formatDate(b.dates?.endDate)}
                </p>
                <p className="mt-1 text-xs font-bold text-[#12352D]">
                  {b.travellers} traveller{b.travellers === 1 ? '' : 's'} · Total {formatINR(b.total)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/bookings/${b._id}`} className="btn-secondary rounded-full px-4 py-2 text-xs">
                  Receipt
                </Link>
                {['confirmed', 'completed'].includes(b.status) && (
                  <Link
                    to={`/packages/${b.packageId?._id}`}
                    className="btn-primary rounded-full px-4 py-2 text-xs"
                  >
                    Review Trip
                  </Link>
                )}
                {['pending', 'confirmed'].includes(b.status) && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(b)}
                    className="rounded-full border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Booking"
        message={`Cancel booking ${cancelTarget?.bookingRef} for "${cancelTarget?.packageId?.title}" and issue a test refund?`}
        confirmLabel="Cancel Booking"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}

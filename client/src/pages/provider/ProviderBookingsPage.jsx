import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../utils/formatters';

export default function ProviderBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const qs = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/bookings/provider${qs}`);
      setBookings(data.bookings || []);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [filter]);

  const handleUpdate = async (id, status) => {
    try {
      const { data } = await api.patch(`/bookings/${id}/status`, { status });
      toast.success(data.message);
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update status');
    }
  };

  return (
    <DashboardLayout
      title="Manage Bookings"
      subtitle="Review traveller bookings, special requests, and trip completion."
      actions={
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-full border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2 text-xs font-bold"
        >
          <option value="">All Requests</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[22px]" />
      ) : bookings.length === 0 ? (
        <div className="wayfare-card p-10 text-center text-sm text-[#5A6B65]">
          No bookings match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="wayfare-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-[#12352D]">
                    {b.userId?.name} ({b.bookingRef})
                  </span>
                  <StatusBadge status={b.status} />
                  <StatusBadge status={b.paymentStatus} />
                </div>
                <p className="mt-1 text-xs text-[#5A6B65]">
                  {b.packageId?.title} · {formatDate(b.dates?.startDate)} · {b.travellers}{' '}
                  traveller(s) · {formatINR(b.total)}
                </p>
                {b.specialRequests && (
                  <p className="mt-1 text-xs text-[#12352D]">
                    <strong>Request:</strong> {b.specialRequests}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={b.status === 'confirmed'}
                  onClick={() => handleUpdate(b._id, 'confirmed')}
                  className="rounded-full bg-[#E2EFEA] px-4 py-2 text-xs font-bold text-[#12352D] disabled:opacity-45"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  disabled={b.status === 'completed'}
                  onClick={() => handleUpdate(b._id, 'completed')}
                  className="rounded-full bg-[#EFE9DF] px-4 py-2 text-xs font-bold text-[#12352D] disabled:opacity-45"
                >
                  Complete
                </button>
                <button
                  type="button"
                  disabled={b.status === 'rejected'}
                  onClick={() => handleUpdate(b._id, 'rejected')}
                  className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 disabled:opacity-45"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

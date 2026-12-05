import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Pencil, PlusCircle, Ticket, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import { formatDate, formatINR } from '../../utils/formatters';

export default function ProviderDashboard() {
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pkgRes, bookRes] = await Promise.all([
          api.get('/packages/provider/my'),
          api.get('/bookings/provider'),
        ]);
        setPackages(pkgRes.data.packages || []);
        setBookings(bookRes.data.bookings || []);
      } catch {
        toast.error('Failed to load partner dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleStatusUpdate = async (bookingId, status) => {
    setUpdatingId(bookingId);
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(data.message);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId
            ? {
                ...b,
                status,
                paymentStatus: status === 'rejected' ? 'refunded' : b.paymentStatus,
              }
            : b
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update booking');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeletePackage = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/packages/${deleteTarget._id}`);
      setPackages((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success('Package deleted');
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete package');
    } finally {
      setDeleting(false);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  return (
    <DashboardLayout
      title="Travel Partner Console"
      subtitle="Publish curated packages and manage traveller booking requests."
      actions={
        <Link
          to="/provider/packages/new"
          className="btn-coral inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Package
        </Link>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[22px]" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#E2EFEA] p-5">
              <span className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                Your Packages <Briefcase className="h-4 w-4 text-[#12352D]" />
              </span>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {packages.length}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#FCECE6] p-5">
              <span className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                Total Bookings <Ticket className="h-4 w-4 text-[#E06D44]" />
              </span>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {bookings.length}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#EFE9DF] p-5">
              <span className="text-xs font-bold uppercase text-[#5A6B65]">Pending Action</span>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {pendingCount}
              </p>
            </div>
          </div>

          <div className="rounded-[22px] border border-[#E5DFD5] bg-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD5] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[#12352D]">
                Your Published Packages
              </h2>
              <Link
                to="/provider/bookings"
                className="text-xs font-bold text-[#E06D44] hover:underline"
              >
                All Booking Requests →
              </Link>
            </div>

            {packages.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#5A6B65]">
                No packages created yet. Click Add New Package to publish your first listing!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E5DFD5] text-xs uppercase text-[#5A6B65]">
                    <tr>
                      <th className="pb-3">Package</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DFD5]">
                    {packages.map((p) => (
                      <tr key={p._id}>
                        <td className="py-3.5 pr-4">
                          <Link
                            to={`/packages/${p._id}`}
                            className="font-bold text-[#12352D] hover:text-[#E06D44]"
                          >
                            {p.title}
                          </Link>
                          <p className="text-xs text-[#5A6B65]">
                            {p.destinationId?.name}, {p.destinationId?.country}
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#5A6B65]">{p.category}</td>
                        <td className="py-3.5 pr-4 font-bold text-[#12352D]">
                          {formatINR(p.price)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex gap-1">
                            <Link
                              to={`/provider/packages/${p._id}/edit`}
                              className="rounded-full p-2 text-[#5A6B65] hover:bg-[#FAF7F2] hover:text-[#12352D]"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(p)}
                              className="rounded-full p-2 text-[#5A6B65] hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {bookings.length > 0 && (
            <div className="rounded-[22px] border border-[#E5DFD5] bg-white p-6">
              <h2 className="mb-4 border-b border-[#E5DFD5] pb-3 font-editorial text-2xl font-bold text-[#12352D]">
                Recent Booking Requests
              </h2>
              <div className="divide-y divide-[#E5DFD5]">
                {bookings.slice(0, 5).map((b) => (
                  <div
                    key={b._id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#12352D]">
                          {b.userId?.name} · {b.bookingRef}
                        </span>
                        <StatusBadge status={b.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-[#5A6B65]">
                        {b.packageId?.title} · {formatDate(b.dates?.startDate)} · {b.travellers}{' '}
                        traveller(s) · {formatINR(b.total)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={updatingId === b._id || b.status === 'confirmed'}
                        onClick={() => handleStatusUpdate(b._id, 'confirmed')}
                        className="rounded-full bg-[#E2EFEA] px-3.5 py-1.5 text-xs font-bold text-[#12352D] hover:bg-emerald-200/70 disabled:opacity-45"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === b._id || b.status === 'completed'}
                        onClick={() => handleStatusUpdate(b._id, 'completed')}
                        className="rounded-full bg-[#EFE9DF] px-3.5 py-1.5 text-xs font-bold text-[#12352D] disabled:opacity-45"
                      >
                        Complete
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === b._id || b.status === 'rejected'}
                        onClick={() => handleStatusUpdate(b._id, 'rejected')}
                        className="rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 disabled:opacity-45"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Package"
        message={`Delete "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeletePackage}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}

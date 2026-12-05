import { useEffect, useState } from 'react';
import { Globe, Briefcase, Ticket, Users, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../utils/formatters';

export default function AdminDashboard() {
  const [tab, setTab] = useState('destinations');
  const [stats, setStats] = useState({});
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newDest, setNewDest] = useState({
    name: '',
    country: '',
    category: 'Coastal',
    bestSeason: 'April – October',
    description: '',
    imageUrl: '',
  });
  const [creatingDest, setCreatingDest] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, destRes, bookRes, usrRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/destinations'),
        api.get('/admin/bookings'),
        api.get('/admin/users'),
      ]);
      setStats(ov.data.stats || {});
      setDestinations(destRes.data.destinations || []);
      setBookings(bookRes.data.bookings || []);
      setUsers(usrRes.data.users || []);
    } catch {
      toast.error('Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddDestination = async (e) => {
    e.preventDefault();
    if (!newDest.name.trim() || !newDest.country.trim() || !newDest.description.trim()) {
      toast.error('Please fill destination name, country, and description.');
      return;
    }
    setCreatingDest(true);
    try {
      await api.post('/destinations', {
        ...newDest,
        images: newDest.imageUrl ? [newDest.imageUrl] : [],
      });
      toast.success('Destination added!');
      setNewDest({
        name: '',
        country: '',
        category: 'Coastal',
        bestSeason: 'April – October',
        description: '',
        imageUrl: '',
      });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to add destination');
    } finally {
      setCreatingDest(false);
    }
  };

  const handleDeleteDestination = async (id) => {
    try {
      await api.delete(`/destinations/${id}`);
      toast.success('Destination deleted');
      loadAll();
    } catch {
      toast.error('Unable to delete destination');
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/status`);
      toast.success(data.message);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-3.5 py-2 text-sm outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <DashboardLayout
      title="Admin Control Console"
      subtitle="Manage curated destinations, monitor bookings, and oversee accounts."
    >
      {loading ? (
        <div className="skeleton h-80 rounded-[22px]" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#E2EFEA] p-4">
              <span className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                Destinations <Globe className="h-4 w-4 text-[#12352D]" />
              </span>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {stats.totalDestinations || 0}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#FCECE6] p-4">
              <span className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                Packages <Briefcase className="h-4 w-4 text-[#E06D44]" />
              </span>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {stats.publishedPackages || 0}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#E6F2FA] p-4">
              <span className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                Bookings <Ticket className="h-4 w-4 text-[#0C5A8A]" />
              </span>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {stats.totalBookings || 0}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#EFE9DF] p-4">
              <span className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                Users <Users className="h-4 w-4 text-[#12352D]" />
              </span>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {stats.totalUsers || 0}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'destinations', label: `Destinations (${destinations.length})` },
              { id: 'bookings', label: `All Bookings (${bookings.length})` },
              { id: 'users', label: `Users (${users.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-[#12352D] text-white'
                    : 'border border-[#E5DFD5] bg-white text-[#5A6B65]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'destinations' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddDestination}
                className="space-y-3 rounded-[22px] border border-[#E5DFD5] bg-white p-6"
              >
                <h2 className="font-editorial text-xl font-bold text-[#12352D]">
                  Add New Destination
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <input
                    type="text"
                    required
                    placeholder="City / Region"
                    value={newDest.name}
                    onChange={(e) => setNewDest({ ...newDest, name: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Country"
                    value={newDest.country}
                    onChange={(e) => setNewDest({ ...newDest, country: e.target.value })}
                    className={inputCls}
                  />
                  <select
                    value={newDest.category}
                    onChange={(e) => setNewDest({ ...newDest, category: e.target.value })}
                    className={inputCls}
                  >
                    <option value="Coastal">Coastal</option>
                    <option value="Mountains">Mountains</option>
                    <option value="Heritage">Heritage</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Wellness">Wellness</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Best Season"
                    value={newDest.bestSeason}
                    onChange={(e) => setNewDest({ ...newDest, bestSeason: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Short travel description..."
                    value={newDest.description}
                    onChange={(e) => setNewDest({ ...newDest, description: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    type="url"
                    placeholder="Cover photo URL (https://...)"
                    value={newDest.imageUrl}
                    onChange={(e) => setNewDest({ ...newDest, imageUrl: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <button
                  type="submit"
                  disabled={creatingDest}
                  className="btn-coral inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {creatingDest ? 'Adding...' : 'Add Destination'}
                </button>
              </form>

              <div className="divide-y divide-[#E5DFD5] rounded-[22px] border border-[#E5DFD5] bg-white">
                {destinations.map((d) => (
                  <div key={d._id} className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <p className="text-sm font-extrabold text-[#12352D]">
                        {d.name}, {d.country}{' '}
                        <span className="ml-2 rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-bold text-[#E06D44]">
                          {d.category}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#5A6B65]">
                        Best: {d.bestSeason} · {d.packagesCount || 0} packages
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteDestination(d._id)}
                      className="rounded-full p-2 text-rose-600 hover:bg-rose-50"
                      title="Delete destination"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'bookings' && (
            <div className="divide-y divide-[#E5DFD5] rounded-[22px] border border-[#E5DFD5] bg-white">
              {bookings.map((b) => (
                <div key={b._id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#12352D]">
                        {b.bookingRef} · {b.packageId?.title}
                      </span>
                      <StatusBadge status={b.status} />
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                    <p className="mt-1 text-xs text-[#5A6B65]">
                      Traveller: {b.userId?.name} · Host: {b.providerId?.agencyName || b.providerId?.name} ·{' '}
                      {formatDate(b.dates?.startDate)} · {formatINR(b.total)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'users' && (
            <div className="divide-y divide-[#E5DFD5] rounded-[22px] border border-[#E5DFD5] bg-white">
              {users.map((u) => (
                <div key={u._id} className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-sm font-extrabold text-[#12352D]">
                      {u.name}{' '}
                      <span className="ml-1.5 rounded-full bg-[#EFE9DF] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                        {u.role}
                      </span>
                    </p>
                    <p className="text-xs text-[#5A6B65]">{u.email}</p>
                  </div>
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleToggleUser(u._id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                        u.isActive ? 'bg-rose-50 text-rose-700' : 'bg-[#E2EFEA] text-[#12352D]'
                      }`}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

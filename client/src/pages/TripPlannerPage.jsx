import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, MapPin, Plus, Trash2, Users, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import TravelImage from '../components/TravelImage';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import { formatDate } from '../utils/formatters';

export default function TripPlannerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    destinationId: searchParams.get('destinationId') || '',
    title: '',
    startDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 18 * 86400000).toISOString().split('T')[0],
    travellers: 2,
    notes: '',
  });

  useEffect(() => {
    const loadPlanner = async () => {
      setLoading(true);
      try {
        const [tripRes, destRes] = await Promise.all([
          api.get('/trips'),
          api.get('/destinations'),
        ]);
        const destList = destRes.data.destinations || [];
        setTrips(tripRes.data.trips || []);
        setDestinations(destList);
        setForm((prev) => ({
          ...prev,
          destinationId: prev.destinationId || destList[0]?._id || '',
        }));
      } catch {
        toast.error('Failed to load trip planner');
      } finally {
        setLoading(false);
      }
    };
    loadPlanner();
  }, []);

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    if (!form.destinationId || form.title.trim().length < 2) {
      toast.error('Please select a destination and enter a trip title.');
      return;
    }
    if (new Date(form.endDate) < new Date(form.startDate)) {
      toast.error('End date cannot be earlier than start date.');
      return;
    }

    setCreating(true);
    try {
      const { data } = await api.post('/trips', form);
      toast.success(data.message);
      navigate(`/trips/${data.trip._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to create trip');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTrip = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/trips/${deleteTarget._id}`);
      setTrips((prev) => prev.filter((t) => t._id !== deleteTarget._id));
      toast.success('Trip deleted');
      setDeleteTarget(null);
    } catch {
      toast.error('Unable to delete trip');
    } finally {
      setDeleting(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#12352D] outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E06D44]">
            Interactive Itinerary Studio
          </p>
          <h1 className="mt-1.5 font-editorial text-4xl font-bold text-[#12352D] sm:text-5xl">
            Trip Planner &amp; Itineraries
          </h1>
          <p className="mt-1.5 text-sm text-[#5A6B65]">
            Create a trip, organize day-by-day activities, and keep your travel schedule synced.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCreateTrip}
              className="space-y-4 rounded-[24px] border border-[#E5DFD5] bg-white p-6"
            >
              <h2 className="font-editorial text-2xl font-bold text-[#12352D]">
                Start a New Trip
              </h2>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                  Destination
                </label>
                <select
                  value={form.destinationId}
                  onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
                  className={inputCls}
                >
                  {destinations.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}, {d.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                  Trip Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Spring Blossom Week in Kyoto"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                  Travellers
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.travellers}
                  onChange={(e) => setForm({ ...form, travellers: Number(e.target.value) })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                  Trip Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Packing priorities, food spots, or flight notes..."
                  className={inputCls}
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="btn-coral flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {creating ? 'Creating Trip...' : 'Create & Open Itinerary'}
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-editorial text-2xl font-bold text-[#12352D]">
              Your Trips ({trips.length})
            </h2>

            {loading ? (
              <div className="skeleton h-64 rounded-[22px]" />
            ) : trips.length === 0 ? (
              <div className="wayfare-card p-10 text-center text-sm text-[#5A6B65]">
                No trips planned yet. Use the form on the left to start your first itinerary!
              </div>
            ) : (
              <div className="space-y-4">
                {trips.map((trip) => (
                  <div
                    key={trip._id}
                    className="wayfare-card flex flex-col gap-4 overflow-hidden p-4 sm:flex-row sm:items-center"
                  >
                    <TravelImage
                      src={trip.destinationId?.images?.[0]}
                      alt={trip.title}
                      className="h-28 w-full shrink-0 rounded-2xl object-cover sm:w-36"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={trip.status} />
                        <span className="text-xs font-semibold text-[#5A6B65]">
                          {trip.itemsCount || 0} planned activities
                        </span>
                      </div>
                      <h3 className="mt-1.5 truncate text-lg font-extrabold text-[#12352D]">
                        {trip.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#5A6B65]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#E06D44]" />
                          {trip.destinationId?.name}, {trip.destinationId?.country}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {trip.travellers}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        to={`/trips/${trip._id}`}
                        className="btn-primary inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs"
                      >
                        Edit Itinerary <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(trip)}
                        aria-label="Delete trip"
                        className="rounded-full p-2 text-[#5A6B65] hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Trip"
        message={`Delete "${deleteTarget?.title}" and all its scheduled itinerary activities?`}
        confirmLabel="Delete Trip"
        loading={deleting}
        onConfirm={handleDeleteTrip}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

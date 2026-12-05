import { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Calendar,
  Clock,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/formatters';

export default function TripDetailPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [newItem, setNewItem] = useState({
    dayNumber: 1,
    title: '',
    location: '',
    time: '09:30 AM',
    notes: '',
  });

  useEffect(() => {
    const loadTrip = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/trips/${id}`);
        setTrip(data.trip);
        setItems(data.items || []);
      } catch {
        toast.error('Unable to load trip itinerary');
      } finally {
        setLoading(false);
      }
    };
    loadTrip();
  }, [id]);

  const totalDays = useMemo(() => {
    if (!trip?.startDate || !trip?.endDate) return 3;
    const diff = Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / 86400000) + 1;
    const maxItemDay = items.reduce((m, it) => Math.max(m, it.dayNumber || 1), 1);
    return Math.max(1, diff, maxItemDay);
  }, [trip, items]);

  const groupedByDay = useMemo(() => {
    const map = {};
    for (let d = 1; d <= totalDays; d += 1) {
      map[d] = [];
    }
    items.forEach((it) => {
      const day = it.dayNumber || 1;
      if (!map[day]) map[day] = [];
      map[day].push(it);
    });
    return map;
  }, [items, totalDays]);

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) {
      toast.error('Please enter an activity title.');
      return;
    }
    setAdding(true);
    try {
      const { data } = await api.post(`/trips/${id}/items`, newItem);
      setItems((prev) => [...prev, data.item]);
      toast.success(data.message);
      setNewItem((prev) => ({ ...prev, title: '', location: '', notes: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to add activity');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      await api.delete(`/trips/${id}/items/${itemId}`);
      setItems((prev) => prev.filter((it) => it._id !== itemId));
      toast.success('Activity removed');
    } catch {
      toast.error('Unable to remove activity');
    }
  };

  const handleMove = async (dayNumber, index, direction) => {
    const dayItems = [...(groupedByDay[dayNumber] || [])];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= dayItems.length) return;

    const [moved] = dayItems.splice(index, 1);
    dayItems.splice(targetIdx, 0, moved);

    const orderedIds = dayItems.map((it) => it._id);
    try {
      const { data } = await api.patch(`/trips/${id}/items/reorder`, { orderedIds });
      setItems(data.items || []);
      toast.success('Day order updated');
    } catch {
      toast.error('Unable to reorder activities');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="skeleton h-96 rounded-[24px]" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="wayfare-card p-12">
          <h2 className="font-editorial text-3xl font-bold text-[#12352D]">Trip Not Found</h2>
          <Link to="/planner" className="btn-primary mt-5 inline-block rounded-full px-6 py-2.5 text-sm">
            ← Back to Trip Planner
          </Link>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#12352D] outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/planner"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#5A6B65] hover:border-[#12352D] hover:text-[#12352D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Trips
        </Link>

        <div className="mb-8 rounded-[24px] border border-[#E5DFD5] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <StatusBadge status={trip.status} />
              <h1 className="mt-2 font-editorial text-3xl font-bold text-[#12352D] sm:text-4xl">
                {trip.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#5A6B65]">
                <span className="inline-flex items-center gap-1 text-[#E06D44]">
                  <MapPin className="h-3.5 w-3.5" />
                  {trip.destinationId?.name}, {trip.destinationId?.country}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(trip.startDate)} – {formatDate(trip.endDate)} ({totalDays} Days)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {trip.travellers} traveller{trip.travellers === 1 ? '' : 's'}
                </span>
              </div>
              {trip.notes && <p className="mt-3 text-sm text-[#5A6B65]">{trip.notes}</p>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Add Activity Form */}
          <div className="lg:col-span-4">
            <form
              onSubmit={handleAddActivity}
              className="sticky top-24 space-y-4 rounded-[22px] border border-[#E5DFD5] bg-white p-6"
            >
              <h2 className="font-editorial text-2xl font-bold text-[#12352D]">Add Activity</h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                    Day
                  </label>
                  <select
                    value={newItem.dayNumber}
                    onChange={(e) => setNewItem({ ...newItem, dayNumber: Number(e.target.value) })}
                    className={inputCls}
                  >
                    {Array.from({ length: totalDays }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        Day {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                    Time
                  </label>
                  <input
                    type="text"
                    value={newItem.time}
                    onChange={(e) => setNewItem({ ...newItem, time: e.target.value })}
                    placeholder="09:30 AM"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                  Activity Title
                </label>
                <input
                  type="text"
                  required
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  placeholder="e.g. Sunrise walk at Arashiyama"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                  Place / Address
                </label>
                <input
                  type="text"
                  value={newItem.location}
                  onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                  placeholder="e.g. Nishiki Market"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={newItem.notes}
                  onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                  placeholder="Tickets, dress code, dining tips..."
                  className={inputCls}
                />
              </div>

              <button
                type="submit"
                disabled={adding}
                className="btn-coral flex w-full items-center justify-center gap-1.5 rounded-full py-3 text-sm disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {adding ? 'Adding...' : `Add to Day ${newItem.dayNumber}`}
              </button>
            </form>
          </div>

          {/* Day-wise Timeline */}
          <div className="space-y-6 lg:col-span-8">
            {Array.from({ length: totalDays }, (_, i) => i + 1).map((dayNum) => {
              const dayItems = groupedByDay[dayNum] || [];
              return (
                <div
                  key={dayNum}
                  className="rounded-[22px] border border-[#E5DFD5] bg-white p-6"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD5] pb-3">
                    <h3 className="font-editorial text-2xl font-bold text-[#12352D]">
                      Day {dayNum}
                    </h3>
                    <span className="rounded-full bg-[#EFE9DF] px-3 py-1 text-xs font-bold text-[#12352D]">
                      {dayItems.length} item{dayItems.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {dayItems.length === 0 ? (
                    <p className="rounded-xl bg-[#FAF7F2] p-4 text-xs font-medium text-[#5A6B65]">
                      No activities added for Day {dayNum} yet — use the left panel to schedule one.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {dayItems.map((item, idx) => (
                        <div
                          key={item._id}
                          className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#E06D44]">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {item.time}
                              </span>
                              {item.location && (
                                <span className="inline-flex items-center gap-1 text-[#5A6B65]">
                                  · <MapPin className="h-3 w-3" /> {item.location}
                                </span>
                              )}
                            </div>
                            <h4 className="mt-1 text-sm font-extrabold text-[#12352D]">
                              {item.title}
                            </h4>
                            {item.notes && (
                              <p className="mt-1 text-xs text-[#5A6B65]">{item.notes}</p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMove(dayNum, idx, -1)}
                              title="Move up"
                              className="rounded-full p-1.5 text-[#5A6B65] hover:bg-white disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === dayItems.length - 1}
                              onClick={() => handleMove(dayNum, idx, 1)}
                              title="Move down"
                              className="rounded-full p-1.5 text-[#5A6B65] hover:bg-white disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item._id)}
                              title="Remove activity"
                              className="rounded-full p-1.5 text-[#5A6B65] hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

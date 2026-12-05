import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Heart, Map, Ticket, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import DestinationCard from '../../components/DestinationCard';
import { formatDate, formatINR } from '../../utils/formatters';

export default function TravellerDashboard() {
  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [savedPackagesCount, setSavedPackagesCount] = useState(0);
  const [tab, setTab] = useState('trips');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [tripRes, bookRes, meRes] = await Promise.all([
          api.get('/trips'),
          api.get('/bookings/my'),
          api.get('/auth/me'),
        ]);
        setTrips(tripRes.data.trips || []);
        setBookings(bookRes.data.bookings || []);
        setSavedDestinations(meRes.data.savedDestinationsList || []);
        setSavedPackagesCount((meRes.data.savedPackagesList || []).length);
      } catch {
        // empty fallback
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <DashboardLayout
      title="Traveller Dashboard"
      subtitle="Manage your custom day-wise trips, confirmed bookings, and saved destinations."
      actions={
        <Link to="/planner" className="btn-coral rounded-full px-5 py-2.5 text-sm">
          + Plan New Trip
        </Link>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[22px]" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#E2EFEA] p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                <span>Planned Trips</span>
                <Map className="h-4 w-4 text-[#12352D]" />
              </div>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">{trips.length}</p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#FCECE6] p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                <span>Bookings</span>
                <Ticket className="h-4 w-4 text-[#E06D44]" />
              </div>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {bookings.length}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#E6F2FA] p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                <span>Saved Places</span>
                <Heart className="h-4 w-4 text-[#0C5A8A]" />
              </div>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {savedDestinations.length}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5DFD5] bg-[#EFE9DF] p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-[#5A6B65]">
                <span>Saved Packages</span>
                <Calendar className="h-4 w-4 text-[#12352D]" />
              </div>
              <p className="mt-2 font-editorial text-3xl font-bold text-[#12352D]">
                {savedPackagesCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'trips', label: `My Trips (${trips.length})` },
              { id: 'bookings', label: `My Bookings (${bookings.length})` },
              { id: 'saved', label: `Saved Destinations (${savedDestinations.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-[#12352D] text-white'
                    : 'border border-[#E5DFD5] bg-white text-[#5A6B65] hover:border-[#12352D]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'trips' && (
            <div className="rounded-[22px] border border-[#E5DFD5] bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD5] pb-3">
                <h2 className="font-editorial text-2xl font-bold text-[#12352D]">
                  Trips &amp; Itineraries
                </h2>
                <Link to="/planner" className="text-xs font-bold text-[#E06D44] hover:underline">
                  Open Trip Studio →
                </Link>
              </div>
              {trips.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#5A6B65]">
                  No trips yet. Create one in the Trip Planner!
                </p>
              ) : (
                <div className="divide-y divide-[#E5DFD5]">
                  {trips.map((trip) => (
                    <div
                      key={trip._id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/trips/${trip._id}`}
                            className="text-base font-extrabold text-[#12352D] hover:text-[#E06D44]"
                          >
                            {trip.title}
                          </Link>
                          <StatusBadge status={trip.status} />
                        </div>
                        <p className="mt-1 text-xs text-[#5A6B65]">
                          {trip.destinationId?.name}, {trip.destinationId?.country} ·{' '}
                          {formatDate(trip.startDate)} – {formatDate(trip.endDate)} ·{' '}
                          {trip.itemsCount || 0} activities
                        </p>
                      </div>
                      <Link
                        to={`/trips/${trip._id}`}
                        className="btn-secondary inline-flex items-center gap-1 self-start rounded-full px-4 py-2 text-xs"
                      >
                        Edit Itinerary <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'bookings' && (
            <div className="rounded-[22px] border border-[#E5DFD5] bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD5] pb-3">
                <h2 className="font-editorial text-2xl font-bold text-[#12352D]">
                  Booking History
                </h2>
                <Link
                  to="/traveller/bookings"
                  className="text-xs font-bold text-[#E06D44] hover:underline"
                >
                  Manage all →
                </Link>
              </div>
              {bookings.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#5A6B65]">No bookings placed yet.</p>
              ) : (
                <div className="divide-y divide-[#E5DFD5]">
                  {bookings.map((b) => (
                    <div
                      key={b._id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/bookings/${b._id}`}
                            className="text-sm font-extrabold text-[#12352D] hover:text-[#E06D44]"
                          >
                            {b.packageId?.title}
                          </Link>
                          <StatusBadge status={b.status} />
                          <StatusBadge status={b.paymentStatus} />
                        </div>
                        <p className="mt-1 text-xs text-[#5A6B65]">
                          Ref: {b.bookingRef} · {formatDate(b.dates?.startDate)} ·{' '}
                          {formatINR(b.total)}
                        </p>
                      </div>
                      <Link
                        to={`/bookings/${b._id}`}
                        className="btn-secondary self-start rounded-full px-4 py-2 text-xs"
                      >
                        View Receipt
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'saved' && (
            <div>
              {savedDestinations.length === 0 ? (
                <div className="wayfare-card p-10 text-center text-sm text-[#5A6B65]">
                  Bookmark destinations while exploring to keep your shortlist here.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {savedDestinations.map((dest) => (
                    <DestinationCard key={dest._id} destination={dest} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Sun,
  Mountain,
  Landmark,
  Sparkles,
  Calendar,
  ShieldCheck,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DestinationCard from '../components/DestinationCard';
import PackageCard from '../components/PackageCard';
import TravelImage from '../components/TravelImage';

const HERO_PHOTO =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80';

const CATEGORIES = [
  { label: 'Coastal', icon: Sun, desc: 'Islands & cliffside retreats', bg: 'bg-[#E6F2FA] border-[#BEE0F5]' },
  { label: 'Mountains', icon: Mountain, desc: 'Alpine trails & high passes', bg: 'bg-[#E2EFEA] border-[#B7D8CD]' },
  { label: 'Heritage', icon: Landmark, desc: 'Palaces, shrines & craft', bg: 'bg-[#EFE9DF] border-[#DDD3C4]' },
  { label: 'Wellness', icon: Sparkles, desc: 'Retreats & slow nature stays', bg: 'bg-[#FCECE6] border-[#F6C8B6]' },
];

export default function HomePage() {
  const { user, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [destRes, pkgRes] = await Promise.all([
          api.get('/destinations'),
          api.get('/packages?limit=6&sort=popular'),
        ]);
        setDestinations(destRes.data.destinations || []);
        setPackages(pkgRes.data.packages || []);
      } catch {
        // fallback empty
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    navigate(`/destinations${qs}`);
  };

  const spotlightPkg = packages[0] || null;

  return (
    <div className="bg-[#FAF7F2] text-[#12352D]">
      {/* Hero */}
      <section className="border-b border-[#E5DFD5] bg-gradient-to-b from-white via-[#FAF7F2] to-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E06D44]">
                <Compass className="h-3.5 w-3.5" />
                Wayfare · Travel &amp; Itinerary Studio
              </div>

              <h1 className="mt-5 font-editorial text-5xl font-bold leading-[1.02] tracking-tight text-[#12352D] sm:text-6xl">
                Journeys crafted around{' '}
                <span className="italic text-[#E06D44]">how you</span> explore.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5A6B65] sm:text-lg">
                Discover sunlit coastal towns and alpine retreats, build day-by-day trip
                itineraries, and reserve curated stays with verified local partners.
              </p>

              <form
                onSubmit={handleSearch}
                className="mt-8 flex flex-col gap-2 rounded-[24px] border border-[#E5DFD5] bg-white p-2 shadow-[0_20px_45px_-18px_rgba(18,53,45,0.16)] sm:flex-row sm:items-center sm:rounded-full"
              >
                <div className="flex flex-1 items-center gap-2.5 px-4 py-2">
                  <Search className="h-4 w-4 shrink-0 text-[#E06D44]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Where to? Santorini, Kyoto, Ladakh..."
                    className="w-full bg-transparent text-sm text-[#12352D] placeholder-[#5A6B65]/75 focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn-coral rounded-full px-6 py-3 text-sm">
                  Explore Places
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/packages"
                  className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm"
                >
                  Browse Packages
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={user ? getDashboardPath() : '/planner'}
                  className="btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm"
                >
                  <Calendar className="h-4 w-4 text-[#E06D44]" />
                  {user ? 'Open Dashboard' : 'Plan an Itinerary'}
                </Link>
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                <div className="overflow-hidden rounded-[26px] border border-[#E5DFD5] bg-[#E2EFEA] shadow-[0_26px_55px_-20px_rgba(18,53,45,0.22)]">
                  <TravelImage
                    src={HERO_PHOTO}
                    alt="Sunlit coastal shoreline and turquoise ocean waves"
                    label="Curated Destinations"
                    className="h-[360px] w-full object-cover sm:h-[430px]"
                  />
                </div>

                <div className="absolute -right-2 top-5 hidden rounded-2xl border border-[#E5DFD5] bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md sm:block">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6B65]">
                    Curated Atlas
                  </p>
                  <p className="text-sm font-extrabold text-[#12352D]">
                    {destinations.length} Handpicked Regions
                  </p>
                </div>

                {spotlightPkg && (
                  <Link
                    to={`/packages/${spotlightPkg._id}`}
                    className="absolute -bottom-5 left-4 flex max-w-[290px] items-center gap-3 rounded-2xl border border-[#E5DFD5] bg-white/95 p-3.5 shadow-xl backdrop-blur-md transition hover:-translate-y-0.5"
                  >
                    <TravelImage
                      src={spotlightPkg.images?.[0]}
                      alt={spotlightPkg.title}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#E06D44]">
                        Featured Escape
                      </p>
                      <p className="truncate text-xs font-extrabold text-[#12352D]">
                        {spotlightPkg.title}
                      </p>
                      <p className="text-[11px] font-semibold text-[#5A6B65]">
                        {spotlightPkg.durationDays} Days · ₹{spotlightPkg.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </Link>
                )}

                <div className="absolute -bottom-5 right-4 hidden items-center gap-2 rounded-2xl border border-[#E5DFD5] bg-[#12352D] px-4 py-3 text-white shadow-xl sm:flex">
                  <ShieldCheck className="h-4 w-4 text-[#E06D44]" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                      Instant Planner
                    </p>
                    <p className="text-xs font-bold">Day-by-Day Trips</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Travel Styles */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                to={`/destinations?category=${encodeURIComponent(cat.label)}`}
                className={`group flex items-center justify-between rounded-[20px] border p-4 transition hover:-translate-y-0.5 ${cat.bg}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#12352D] shadow-2xs">
                    <Icon className="h-5 w-5 text-[#E06D44]" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#12352D]">{cat.label}</p>
                    <p className="text-xs text-[#5A6B65]">{cat.desc}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#5A6B65] group-hover:text-[#12352D]" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E06D44]">
              Destination Guides
            </p>
            <h2 className="mt-1 font-editorial text-4xl font-bold text-[#12352D]">
              Where to Next
            </h2>
          </div>
          <Link
            to="/destinations"
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs"
          >
            View all destinations <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton h-80 rounded-[22px]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {destinations.slice(0, 3).map((d) => (
              <DestinationCard key={d._id} destination={d} />
            ))}
          </div>
        )}
      </section>

      {/* Curated Packages */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E06D44]">
              Hosted Experiences &amp; Stays
            </p>
            <h2 className="mt-1 font-editorial text-4xl font-bold text-[#12352D]">
              Curated Travel Packages
            </h2>
          </div>
          <Link
            to="/packages"
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs"
          >
            Browse all packages <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton h-80 rounded-[22px]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.slice(0, 6).map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>

      {/* Bottom Editorial Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-[26px] border border-[#E5DFD5] bg-[#12352D] px-6 py-12 text-[#FAF7F2] sm:px-14">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FCECE6]">
                <MapPin className="h-3.5 w-3.5 text-[#E06D44]" />
                Interactive Day-Wise Planner
              </span>
              <h2 className="mt-4 font-editorial text-4xl font-bold leading-tight">
                Build your dream itinerary, day by day.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                Organize morning hikes, sunset cruises, hotel check-ins, and local dining notes in
                one clean workspace—or book a ready-made package in seconds.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/planner" className="btn-coral rounded-full px-7 py-3 text-sm">
                Launch Trip Planner →
              </Link>
              <Link
                to="/register"
                className="rounded-full border border-white/30 px-7 py-3 text-sm font-bold text-white hover:bg-white/10"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

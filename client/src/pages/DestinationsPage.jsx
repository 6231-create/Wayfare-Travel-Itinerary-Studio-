import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Compass } from 'lucide-react';
import api from '../services/api';
import DestinationCard from '../components/DestinationCard';

const CATEGORIES = ['', 'Coastal', 'Mountains', 'Heritage', 'Adventure', 'Wellness'];

export default function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDestinations = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (category) params.set('category', category);
        const { data } = await api.get(`/destinations?${params.toString()}`);
        setDestinations(data.destinations || []);
      } catch {
        setDestinations([]);
      } finally {
        setLoading(false);
      }
    };
    loadDestinations();
  }, [search, category]);

  const updateCategory = (cat) => {
    setCategory(cat);
    const next = new URLSearchParams();
    if (search.trim()) next.set('search', search.trim());
    if (cat) next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E06D44]">
              Destination Directory
            </p>
            <h1 className="mt-1.5 font-editorial text-4xl font-bold text-[#12352D] sm:text-5xl">
              Explore Curated Regions
            </h1>
            <p className="mt-2 text-sm text-[#5A6B65]">
              Filter by travel mood, season, or region to find packages and build your itinerary.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#E5DFD5] bg-white px-4 py-2.5 shadow-2xs">
            <Search className="h-4 w-4 text-[#E06D44]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, country, season..."
              className="w-60 bg-transparent text-sm text-[#12352D] placeholder-[#5A6B65]/75 focus:outline-none"
            />
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat || 'all'}
              type="button"
              onClick={() => updateCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === cat
                  ? 'bg-[#12352D] text-white'
                  : 'border border-[#E5DFD5] bg-white text-[#5A6B65] hover:border-[#12352D] hover:text-[#12352D]'
              }`}
            >
              {cat || 'All Regions'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="skeleton h-80 rounded-[22px]" />
            ))}
          </div>
        ) : destinations.length === 0 ? (
          <div className="wayfare-card p-12 text-center">
            <Compass className="mx-auto h-10 w-10 text-[#E06D44]" />
            <h2 className="mt-3 font-editorial text-2xl font-bold text-[#12352D]">
              No matching destinations found
            </h2>
            <p className="mt-1 text-sm text-[#5A6B65]">
              Try resetting your category or search query.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                updateCategory('');
              }}
              className="btn-coral mt-5 rounded-full px-6 py-2.5 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

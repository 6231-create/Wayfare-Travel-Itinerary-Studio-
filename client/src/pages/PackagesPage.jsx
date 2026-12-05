import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Briefcase } from 'lucide-react';
import api from '../services/api';
import PackageCard from '../components/PackageCard';
import { formatINR } from '../utils/formatters';

export default function PackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('maxPrice')) || 120000);
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');

  const [packages, setPackages] = useState([]);
  const [facets, setFacets] = useState({ categoryCounts: {}, totalBase: 0 });
  const [loading, setLoading] = useState(true);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category) params.set('category', category);
      if (maxPrice < 120000) params.set('maxPrice', String(maxPrice));
      params.set('sort', sort);
      params.set('limit', '12');

      const { data } = await api.get(`/packages?${params.toString()}`);
      setPackages(data.packages || []);
      if (data.facets) setFacets(data.facets);
    } catch {
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, maxPrice, sort]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setMaxPrice(120000);
    setSort('popular');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-[24px] border border-[#E5DFD5] bg-white p-5 shadow-xs">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="flex items-center gap-2.5 rounded-full border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 lg:col-span-4">
              <Search className="h-4 w-4 text-[#E06D44]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search package, destination, inclusion..."
                className="w-full bg-transparent text-sm text-[#12352D] placeholder-[#5A6B65]/75 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 lg:col-span-4">
              {['', 'Tour Package', 'Boutique Stay', 'Guided Activity'].map((cat) => {
                const count = cat ? facets.categoryCounts[cat] || 0 : facets.totalBase;
                return (
                  <button
                    key={cat || 'all'}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      category === cat
                        ? 'bg-[#12352D] text-white'
                        : 'border border-[#E5DFD5] bg-[#FAF7F2] text-[#5A6B65] hover:border-[#12352D]'
                    }`}
                  >
                    {cat || 'All'} ({count})
                  </button>
                );
              })}
            </div>

            <div className="px-2 lg:col-span-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#5A6B65]">Max Price</span>
                <span className="text-[#E06D44]">
                  {maxPrice >= 120000 ? 'Any' : formatINR(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={15000}
                max={120000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="wayfare-slider w-full"
                aria-label="Maximum package price"
              />
            </div>

            <div className="flex items-center gap-2 lg:col-span-2 lg:justify-end">
              <SlidersHorizontal className="h-4 w-4 text-[#5A6B65]" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full rounded-full border border-[#E5DFD5] bg-[#FAF7F2] px-3.5 py-2 text-xs font-bold text-[#12352D]"
              >
                <option value="popular">Popular</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-editorial text-3xl font-bold text-[#12352D] sm:text-4xl">
            Curated Packages{' '}
            <span className="font-sans text-base font-semibold text-[#5A6B65]">
              ({packages.length})
            </span>
          </h1>
          {(search || category || maxPrice < 120000) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#E06D44] hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="skeleton h-80 rounded-[22px]" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="wayfare-card p-12 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-[#E06D44]" />
            <h2 className="mt-3 font-editorial text-2xl font-bold text-[#12352D]">
              No packages match your filters
            </h2>
            <p className="mt-1 text-sm text-[#5A6B65]">
              Adjust your maximum budget slider or reset your filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-coral mt-5 rounded-full px-6 py-2.5 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

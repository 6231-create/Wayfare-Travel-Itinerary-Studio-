import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Heart, MapPin, Sun, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TravelImage from '../components/TravelImage';
import PackageCard from '../components/PackageCard';

export default function DestinationDetailsPage() {
  const { id } = useParams();
  const { user, toggleSaveDestination } = useAuth();
  const [destination, setDestination] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/destinations/${id}`);
        setDestination(data.destination);
        setPackages(data.packages || []);
      } catch {
        toast.error('Unable to load destination guide');
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="skeleton h-96 rounded-[24px]" />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="wayfare-card p-12">
          <h2 className="font-editorial text-3xl font-bold text-[#12352D]">Destination Not Found</h2>
          <Link to="/destinations" className="btn-primary mt-6 inline-block rounded-full px-6 py-2.5 text-sm">
            ← Back to Destinations
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = (user?.savedDestinations || []).includes(String(destination._id));

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/destinations"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#5A6B65] hover:border-[#12352D] hover:text-[#12352D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Destinations
        </Link>

        <div className="overflow-hidden rounded-[26px] border border-[#E5DFD5] bg-white">
          <div className="relative h-72 w-full sm:h-96">
            <TravelImage
              src={destination.images?.[0]}
              alt={destination.name}
              label={destination.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12352D]/80 via-[#12352D]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-4 text-white sm:flex-row sm:items-end">
              <div>
                <span className="rounded-full bg-[#E06D44] px-3 py-1 text-xs font-bold">
                  {destination.category}
                </span>
                <h1 className="mt-2 font-editorial text-4xl font-bold sm:text-5xl">
                  {destination.name}
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
                  <MapPin className="h-4 w-4" />
                  {destination.region ? `${destination.region}, ` : ''}
                  {destination.country}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleSaveDestination(destination._id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                    isSaved
                      ? 'bg-[#E06D44] text-white'
                      : 'bg-white/95 text-[#12352D] hover:bg-white'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Saved' : 'Save Destination'}
                </button>
                <Link
                  to={`/planner?destinationId=${destination._id}`}
                  className="btn-coral inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Plan Custom Trip
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#E06D44]">
                Destination Guide
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[#12352D]/90">
                {destination.description}
              </p>

              {destination.highlights?.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-extrabold text-[#12352D]">Signature Highlights</h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {destination.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#12352D]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#E06D44]" />
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-5 text-sm">
              <div className="flex items-center gap-2 font-bold text-[#12352D]">
                <Sun className="h-4 w-4 text-[#E06D44]" />
                Best Time to Visit
              </div>
              <p className="text-[#5A6B65]">{destination.bestSeason}</p>
              <div className="border-t border-[#E5DFD5] pt-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                  Typical Trip Budget
                </p>
                <p className="mt-1 font-editorial text-2xl font-bold text-[#12352D]">
                  {destination.averageBudgetLabel}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="mb-6 font-editorial text-3xl font-bold text-[#12352D]">
            Curated Packages in {destination.name} ({packages.length})
          </h2>
          {packages.length === 0 ? (
            <div className="wayfare-card p-10 text-center text-sm text-[#5A6B65]">
              No partner packages published here yet — create your own custom itinerary!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={{ ...pkg, destinationId: destination }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

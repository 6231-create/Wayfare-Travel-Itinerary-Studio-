import { Link } from 'react-router-dom';
import { Heart, MapPin, Sun, ArrowUpRight } from 'lucide-react';
import TravelImage from './TravelImage';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';

export default function DestinationCard({ destination }) {
  const { user, toggleSaveDestination } = useAuth();
  const isSaved = (user?.savedDestinations || []).includes(String(destination._id));

  return (
    <article className="wayfare-card group flex flex-col justify-between overflow-hidden">
      <div>
        <div className="relative h-52 w-full overflow-hidden">
          <TravelImage
            src={destination.images?.[0]}
            alt={`${destination.name}, ${destination.country}`}
            label={destination.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12352D]/70 via-transparent to-transparent" />

          <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
            <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#12352D]">
              {destination.category}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleSaveDestination(destination._id);
            }}
            aria-label={isSaved ? 'Remove destination bookmark' : 'Save destination'}
            className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border transition ${
              isSaved
                ? 'border-[#E06D44] bg-[#E06D44] text-white'
                : 'border-white/60 bg-white/90 text-[#12352D] hover:bg-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
            <div>
              <h3 className="font-editorial text-2xl font-bold leading-none">{destination.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-white/90">
                <MapPin className="h-3 w-3" />
                {destination.country}
              </p>
            </div>
            {destination.startingPrice && (
              <span className="rounded-full bg-[#FAF7F2] px-3 py-1 text-[11px] font-extrabold text-[#12352D]">
                From {formatINR(destination.startingPrice)}
              </span>
            )}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6B65]">
            <span className="inline-flex items-center gap-1.5 text-[#E06D44]">
              <Sun className="h-3.5 w-3.5" />
              Best: {destination.bestSeason}
            </span>
            <span>
              {destination.packagesCount || 0} package{destination.packagesCount === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#5A6B65]">
            {destination.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-[#E5DFD5] px-5 py-3.5">
        <Link
          to={`/destinations/${destination._id}`}
          className="btn-primary flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs"
        >
          Explore Guide
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to={`/planner?destinationId=${destination._id}`}
          className="btn-secondary rounded-full px-4 py-2 text-xs"
        >
          Plan Trip
        </Link>
      </div>
    </article>
  );
}

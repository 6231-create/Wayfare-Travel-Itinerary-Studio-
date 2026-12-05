import { Link } from 'react-router-dom';
import { Clock, Heart, MapPin, Star, Users } from 'lucide-react';
import TravelImage from './TravelImage';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';

export default function PackageCard({ pkg }) {
  const { user, toggleSavePackage } = useAuth();
  const dest = pkg.destinationId || {};
  const isSaved = (user?.savedPackages || []).includes(String(pkg._id));

  return (
    <article className="wayfare-card group flex flex-col justify-between overflow-hidden">
      <div>
        <div className="relative h-48 w-full overflow-hidden">
          <TravelImage
            src={pkg.images?.[0] || dest.images?.[0]}
            alt={pkg.title}
            label={pkg.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
            <span className="rounded-full bg-[#12352D]/90 px-3 py-1 text-[11px] font-bold text-[#FAF7F2]">
              {pkg.category}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleSavePackage(pkg._id);
            }}
            aria-label={isSaved ? 'Remove package bookmark' : 'Save package'}
            className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border transition ${
              isSaved
                ? 'border-[#E06D44] bg-[#E06D44] text-white'
                : 'border-white/60 bg-white/90 text-[#12352D] hover:bg-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B65]">
            <span className="inline-flex items-center gap-1 font-semibold">
              <MapPin className="h-3.5 w-3.5 text-[#E06D44]" />
              {dest.name ? `${dest.name}, ${dest.country}` : 'Curated Destination'}
            </span>
            {pkg.reviewsCount > 0 && (
              <span className="inline-flex items-center gap-1 font-bold text-[#12352D]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {pkg.ratingAverage} ({pkg.reviewsCount})
              </span>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 text-lg font-extrabold leading-snug text-[#12352D]">
            <Link to={`/packages/${pkg._id}`} className="hover:text-[#E06D44]">
              {pkg.title}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5A6B65]">
            {pkg.summary}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#5A6B65]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] px-2.5 py-1 border border-[#E5DFD5]">
              <Clock className="h-3 w-3 text-[#12352D]" />
              {pkg.durationDays} Days
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] px-2.5 py-1 border border-[#E5DFD5]">
              <Users className="h-3 w-3 text-[#12352D]" />
              Max {pkg.capacity}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#E5DFD5] px-5 py-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6B65]">Per person</p>
          <p className="font-editorial text-2xl font-bold text-[#12352D]">
            {formatINR(pkg.price)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/packages/${pkg._id}`} className="btn-secondary rounded-full px-3.5 py-2 text-xs">
            Details
          </Link>
          <Link to={`/checkout/${pkg._id}`} className="btn-coral rounded-full px-4 py-2 text-xs">
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}

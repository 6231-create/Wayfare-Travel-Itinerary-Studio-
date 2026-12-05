import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E5DFD5] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12352D]">
                <Compass className="h-5 w-5 text-[#E06D44]" />
              </span>
              <span className="text-lg font-extrabold text-[#12352D]">
                Way<span className="font-editorial italic text-xl font-bold text-[#E06D44]">fare</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5A6B65]">
              Discover remarkable destinations, organize day-by-day itineraries, and book curated
              stays and experiences with local travel partners.
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-7">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#12352D]">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5A6B65]">
              <li><Link to="/destinations" className="hover:text-[#12352D]">Destinations</Link></li>
              <li><Link to="/packages" className="hover:text-[#12352D]">Tour Packages</Link></li>
              <li><Link to="/planner" className="hover:text-[#12352D]">Trip Planner</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#12352D]">Travellers</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5A6B65]">
              <li><Link to="/traveller/bookings" className="hover:text-[#12352D]">My Bookings</Link></li>
              <li><Link to="/profile" className="hover:text-[#12352D]">Saved Travellers</Link></li>
              <li><Link to="/login" className="hover:text-[#12352D]">Sign In</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#12352D]">Partners</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5A6B65]">
              <li><Link to="/provider/dashboard" className="hover:text-[#12352D]">Partner Console</Link></li>
              <li><Link to="/provider/packages/new" className="hover:text-[#12352D]">List a Package</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[#E5DFD5] pt-6 text-xs text-[#5A6B65] sm:flex-row">
          <p>© {new Date().getFullYear()} Wayfare Travel Studio. Capstone Full-Stack Project.</p>
          <p>Sandbox Mock Payments Only — No Real Card Data Collected</p>
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="wayfare-card p-12">
        <p className="text-xs font-bold uppercase tracking-widest text-[#E06D44]">404</p>
        <h1 className="mt-2 font-editorial text-4xl font-bold text-[#12352D]">
          Page Off the Map
        </h1>
        <p className="mt-2 text-sm text-[#5A6B65]">
          The destination or route you requested could not be found.
        </p>
        <Link to="/" className="btn-primary mt-6 inline-block rounded-full px-6 py-2.5 text-sm">
          Return Home
        </Link>
      </div>
    </div>
  );
}

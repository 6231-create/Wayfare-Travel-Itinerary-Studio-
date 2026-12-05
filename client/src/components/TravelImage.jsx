import { useState } from 'react';
import { Compass } from 'lucide-react';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80';

export default function TravelImage({ src, alt, className = '', label = 'Curated Journey' }) {
  const [failed, setFailed] = useState(false);

  if (!src && failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E2EFEA] via-[#EFE9DF] to-[#FCECE6] text-[#12352D] ${className}`}
      >
        <Compass className="h-8 w-8 text-[#E06D44]" />
        <span className="mt-2 px-4 text-center text-xs font-bold uppercase tracking-wider">
          {label}
        </span>
      </div>
    );
  }

  return (
    <img
      src={failed ? FALLBACK_PHOTO : src || FALLBACK_PHOTO}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={className}
    />
  );
}

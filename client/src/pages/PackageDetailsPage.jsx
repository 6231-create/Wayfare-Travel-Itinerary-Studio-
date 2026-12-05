import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  Heart,
  MapPin,
  Star,
  Users,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TravelImage from '../components/TravelImage';
import { formatDate, formatINR } from '../utils/formatters';

export default function PackageDetailsPage() {
  const { id } = useParams();
  const { user, toggleSavePackage } = useAuth();
  const [pkg, setPkg] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadPkg = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/packages/${id}`);
        setPkg(data.package);
        setReviews(data.reviews || []);
      } catch {
        toast.error('Unable to load package details');
      } finally {
        setLoading(false);
      }
    };
    loadPkg();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      toast.error('Please write at least 5 characters for your review.');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post('/reviews', {
        packageId: pkg._id,
        rating,
        comment: comment.trim(),
      });
      toast.success(data.message);
      setReviews((prev) => [data.review, ...prev]);
      setComment('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="skeleton h-96 rounded-[24px]" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="wayfare-card p-12">
          <h2 className="font-editorial text-3xl font-bold text-[#12352D]">Package Not Found</h2>
          <Link to="/packages" className="btn-primary mt-5 inline-block rounded-full px-6 py-2.5 text-sm">
            ← Browse Packages
          </Link>
        </div>
      </div>
    );
  }

  const dest = pkg.destinationId || {};
  const provider = pkg.providerId || {};
  const isSaved = (user?.savedPackages || []).includes(String(pkg._id));

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/packages"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#5A6B65] hover:border-[#12352D] hover:text-[#12352D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Packages
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="overflow-hidden rounded-[24px] border border-[#E5DFD5] bg-white">
              <div className="relative h-72 w-full sm:h-96">
                <TravelImage
                  src={pkg.images?.[0] || dest.images?.[0]}
                  alt={pkg.title}
                  label={pkg.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-[#12352D] px-3.5 py-1 text-xs font-bold text-white">
                  {pkg.category}
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={dest._id ? `/destinations/${dest._id}` : '/destinations'}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E06D44] hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {dest.name}, {dest.country}
                  </Link>
                  {pkg.reviewsCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#12352D]">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {pkg.ratingAverage} ({pkg.reviewsCount} review{pkg.reviewsCount === 1 ? '' : 's'})
                    </span>
                  )}
                </div>

                <h1 className="mt-2 font-editorial text-3xl font-bold text-[#12352D] sm:text-4xl">
                  {pkg.title}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#5A6B65]">{pkg.summary}</p>

                <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-4 sm:grid-cols-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#5A6B65]">Duration</span>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-[#12352D]">
                      <Clock className="h-4 w-4 text-[#E06D44]" />
                      {pkg.durationDays} Days / {Math.max(1, pkg.durationDays - 1)} Nights
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#5A6B65]">Group Cap</span>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-[#12352D]">
                      <Users className="h-4 w-4 text-[#12352D]" />
                      Up to {pkg.capacity} travellers
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#5A6B65]">Hosted By</span>
                    <p className="mt-1 text-sm font-extrabold text-[#12352D]">
                      {provider.agencyName || provider.name}
                    </p>
                  </div>
                </div>

                {pkg.inclusions?.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-base font-extrabold text-[#12352D]">What&apos;s Included</h2>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {pkg.inclusions.map((inc) => (
                        <div
                          key={inc}
                          className="flex items-center gap-2 rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-semibold text-[#12352D]"
                        >
                          <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                          {inc}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Reviews Section */}
            <div className="rounded-[24px] border border-[#E5DFD5] bg-white p-6 sm:p-8">
              <h2 className="font-editorial text-2xl font-bold text-[#12352D]">
                Traveller Reviews ({reviews.length})
              </h2>

              {user?.role === 'traveller' && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-4 space-y-3 rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#12352D]">
                      Leave a Verified Booking Review
                    </span>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="rounded-full border border-[#E5DFD5] bg-white px-3 py-1 text-xs font-bold"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} Star{n === 1 ? '' : 's'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how the itinerary, stay, or guide experience went (available after a confirmed/completed booking)..."
                    className="w-full rounded-xl border border-[#E5DFD5] bg-white p-3 text-sm focus:border-[#12352D] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="btn-primary rounded-full px-5 py-2 text-xs disabled:opacity-60"
                  >
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              )}

              <div className="mt-5 divide-y divide-[#E5DFD5]">
                {reviews.length === 0 ? (
                  <p className="py-4 text-sm text-[#5A6B65]">
                    No reviews yet for this package.
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev._id} className="py-4 first:pt-1 last:pb-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-[#12352D]">
                          {rev.userId?.name || 'Traveller'}{' '}
                          {rev.userId?.homeCity ? `· ${rev.userId.homeCity}` : ''}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {rev.rating}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#5A6B65]">{rev.comment}</p>
                      <p className="mt-1 text-[11px] text-[#5A6B65]/75">{formatDate(rev.createdAt)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-[24px] border border-[#E5DFD5] bg-white p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                  Starting Package Price
                </p>
                <p className="mt-1 font-editorial text-4xl font-bold text-[#12352D]">
                  {formatINR(pkg.price)}{' '}
                  <span className="font-sans text-xs font-semibold text-[#5A6B65]">/ person</span>
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-4 text-xs text-[#5A6B65]">
                <p className="flex items-center gap-1.5 font-bold text-[#12352D]">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  Protected Sandbox Checkout
                </p>
                <p className="mt-1">
                  Instant booking reference, automatic trip creation in your planner, and easy
                  cancellation on pending/confirmed bookings.
                </p>
              </div>

              <div className="space-y-2.5">
                <Link
                  to={`/checkout/${pkg._id}`}
                  className="btn-coral flex w-full items-center justify-center rounded-full py-3.5 text-sm"
                >
                  Book This Package →
                </Link>
                <button
                  type="button"
                  onClick={() => toggleSavePackage(pkg._id)}
                  className="btn-secondary flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs"
                >
                  <Heart className={`h-4 w-4 ${isSaved ? 'fill-[#E06D44] text-[#E06D44]' : ''}`} />
                  {isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

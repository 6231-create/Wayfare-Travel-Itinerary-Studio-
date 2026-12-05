import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Ticket, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatINR } from '../utils/formatters';

export default function BookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBooking = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/bookings/${id}`);
        setBooking(data.booking);
      } catch {
        toast.error('Unable to load booking details');
      } finally {
        setLoading(false);
      }
    };
    loadBooking();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="skeleton h-80 rounded-[24px]" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Link to="/traveller/bookings" className="btn-primary rounded-full px-6 py-2.5 text-sm">
          ← My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 pt-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          to="/traveller/bookings"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#5A6B65] hover:border-[#12352D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Bookings
        </Link>

        <div className="rounded-[26px] border border-[#E5DFD5] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DFD5] pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Booking Receipt
              </div>
              <h1 className="mt-1 font-editorial text-3xl font-bold text-[#12352D]">
                {booking.packageId?.title}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65]">
                <Ticket className="h-3.5 w-3.5 text-[#E06D44]" />
                Reference: <strong className="text-[#12352D]">{booking.bookingRef}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={booking.status} />
              <StatusBadge status={booking.paymentStatus} />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-5 text-sm sm:grid-cols-3">
            <div>
              <span className="text-[11px] font-bold uppercase text-[#5A6B65]">Destination</span>
              <p className="mt-1 flex items-center gap-1 font-bold text-[#12352D]">
                <MapPin className="h-3.5 w-3.5 text-[#E06D44]" />
                {booking.packageId?.destinationId?.name}, {booking.packageId?.destinationId?.country}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase text-[#5A6B65]">Travel Dates</span>
              <p className="mt-1 flex items-center gap-1 font-bold text-[#12352D]">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(booking.dates?.startDate)} – {formatDate(booking.dates?.endDate)}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase text-[#5A6B65]">Travellers &amp; Total</span>
              <p className="mt-1 flex items-center gap-1 font-bold text-[#12352D]">
                <Users className="h-3.5 w-3.5" />
                {booking.travellers} · {formatINR(booking.total)}
              </p>
            </div>
          </div>

          {booking.specialRequests && (
            <div className="mt-4 rounded-2xl border border-[#E5DFD5] bg-white p-4 text-xs text-[#5A6B65]">
              <strong className="text-[#12352D]">Special Requests:</strong> {booking.specialRequests}
            </div>
          )}

          {booking.partnerNote && (
            <div className="mt-4 rounded-2xl border border-[#B7D8CD] bg-[#E2EFEA]/60 p-4 text-xs text-[#12352D]">
              <strong>Partner Note ({booking.providerId?.agencyName || booking.providerId?.name}):</strong>{' '}
              {booking.partnerNote}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/planner" className="btn-coral rounded-full px-6 py-2.5 text-xs">
              Open Trip Itinerary →
            </Link>
            <Link
              to={`/packages/${booking.packageId?._id}`}
              className="btn-secondary rounded-full px-6 py-2.5 text-xs"
            >
              View Package &amp; Reviews
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

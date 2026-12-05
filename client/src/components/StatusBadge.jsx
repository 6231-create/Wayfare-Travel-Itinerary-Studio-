const STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-[#E2EFEA] text-[#12352D] border-[#B7D8CD]',
  completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  cancelled: 'bg-stone-100 text-stone-600 border-stone-200',
  paid_test: 'bg-[#E6F2FA] text-[#0C5A8A] border-[#BEE0F5]',
  refunded: 'bg-stone-100 text-stone-600 border-stone-200',
  planning: 'bg-[#FCECE6] text-[#B84A24] border-[#F6C8B6]',
  booked: 'bg-[#E2EFEA] text-[#12352D] border-[#B7D8CD]',
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  draft: 'bg-stone-100 text-stone-600 border-stone-200',
};

const LABELS = {
  paid_test: 'Test Paid',
  pending: 'Pending Review',
  confirmed: 'Confirmed',
  completed: 'Completed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
  planning: 'Planning',
  booked: 'Booked',
  published: 'Published',
  draft: 'Draft',
};

export default function StatusBadge({ status }) {
  const key = String(status || 'pending').toLowerCase();
  const cls = STYLES[key] || 'bg-stone-100 text-stone-700 border-stone-200';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cls}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {LABELS[key] || status}
    </span>
  );
}

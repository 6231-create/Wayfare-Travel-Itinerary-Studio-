import { X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12352D]/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-[22px] border border-[#E5DFD5] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-3">
          <h3 className="font-editorial text-xl font-bold text-[#12352D]">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full p-1 text-[#5A6B65] hover:bg-[#FAF7F2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#5A6B65]">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary rounded-full px-5 py-2 text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

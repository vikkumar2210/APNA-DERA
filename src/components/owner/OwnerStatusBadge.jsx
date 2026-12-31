import { LISTING_STATUS } from '../../data/localities';

const STATUS_STYLES = {
  [LISTING_STATUS.DRAFT]: 'bg-slate-100 text-slate-700 border-slate-200',
  [LISTING_STATUS.PENDING]: 'bg-amber-50 text-amber-800 border-amber-200',
  [LISTING_STATUS.APPROVED]: 'bg-[#E6F6F3] text-[#0E7A68] border-[#14A38B]/30',
  [LISTING_STATUS.REJECTED]: 'bg-rose-50 text-rose-700 border-rose-200',
  [LISTING_STATUS.RENTED]: 'bg-sky-50 text-sky-800 border-sky-200',
  [LISTING_STATUS.DEACTIVATED]: 'bg-slate-200/80 text-slate-600 border-slate-300',
};

const DOT_STYLES = {
  [LISTING_STATUS.DRAFT]: 'bg-slate-500',
  [LISTING_STATUS.PENDING]: 'bg-amber-500',
  [LISTING_STATUS.APPROVED]: 'bg-[#14A38B]',
  [LISTING_STATUS.REJECTED]: 'bg-rose-500',
  [LISTING_STATUS.RENTED]: 'bg-sky-600',
  [LISTING_STATUS.DEACTIVATED]: 'bg-slate-500',
};

export default function OwnerStatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES[LISTING_STATUS.DRAFT];
  const dot = DOT_STYLES[status] || DOT_STYLES[LISTING_STATUS.DRAFT];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}

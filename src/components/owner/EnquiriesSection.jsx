import { MessageSquare, Lock, Calendar, MapPin } from 'lucide-react';
import { useOwnerDashboard } from '../../context/OwnerDashboardContext';
import Button from '../common/Button';

const ENQUIRY_STYLES = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  Replied: 'bg-[#E6F6F3] text-[#0E7A68] border-[#14A38B]/30',
  Scheduled: 'bg-sky-50 text-sky-800 border-sky-200',
};

export default function EnquiriesSection() {
  const { myEnquiries } = useOwnerDashboard();

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2A44]">My Enquiries</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Review demo inquiries for your listed rooms. Real-time chat launches in STEP 04.
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-[#14A38B]/25 bg-[#E6F6F3] p-4 text-xs leading-relaxed text-[#0B2A44]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
        <span>
          <strong>Privacy Protection:</strong> Personal phone numbers and email addresses of interested users are never exposed without authorized Step 04 chat consent.
        </span>
      </div>

      <div className="space-y-4">
        {myEnquiries.map((enq) => (
          <div
            key={enq.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft sm:flex-row sm:items-center"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-[#0B2A44]">
                  {enq.seekerDisplayName}
                </h3>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                    ENQUIRY_STYLES[enq.status] || ENQUIRY_STYLES.New
                  }`}
                >
                  {enq.status}
                </span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  DEMO
                </span>
              </div>

              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#14A38B]" />
                  {enq.roomTitle} ({enq.locality})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDate(enq.enquiryDate)}
                </span>
              </p>

              <p className="text-sm text-slate-600">{enq.messagePreview}</p>
            </div>

            <div className="shrink-0">
              <Button
                variant="navy"
                size="sm"
                disabled
                className="cursor-not-allowed opacity-75"
              >
                <MessageSquare className="h-4 w-4" />
                Open Chat (Step 04)
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

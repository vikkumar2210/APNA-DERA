import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MapPin,
  BedDouble,
  Maximize2,
  Layers,
  Bath,
  Users,
  CheckCircle2,
  ShieldAlert,
  Heart,
  Share2,
  Check,
  MessageSquare,
  Flag,
  Info,
  X,
  CalendarCheck,
  Navigation,
} from 'lucide-react';
import { DEMO_ROOMS } from '../data/demoRooms';
import {
  calculateDistanceKm,
  formatDistance,
  getPubliclyVisibleRooms,
} from '../utils/location';
import { useLocationContext } from '../context/LocationContext';
import { useFavourites } from '../context/FavouritesContext';
import { useLanguage } from '../context/LanguageContext';
import DemoNoticeBanner from '../components/common/DemoNoticeBanner';
import Button from '../components/common/Button';
import RoomMap from '../components/location/RoomMap';
import RoomCard from '../components/rooms/RoomCard';

const REPORT_REASONS = [
  'Incorrect rent or deposit information',
  'Room appears unavailable or outdated',
  'Misleading photos or locality',
  'Suspicious / spam listing',
  'Other concern',
];

export default function RoomDetailPage() {
  const { id } = useParams();
  const { language, t } = useLanguage();
  const { userLocation } = useLocationContext();
  const { isFavourite, toggleFavourite } = useFavourites();

  // Security check: only allow publicly Approved listings
  const publicRooms = getPubliclyVisibleRooms(DEMO_ROOMS);
  const room = publicRooms.find((item) => item.id === id);

  const [activeImage, setActiveImage] = useState(0);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportNote, setReportNote] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  if (!room) {
    return (
      <div className="container-app py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-[#E2E9F0] bg-white p-10 shadow-soft">
          <ShieldAlert className="mx-auto h-12 w-12 text-amber-500" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#0B2A44]">
            {language === 'hi' ? 'डेमो लिस्टिंग उपलब्ध नहीं है' : 'Listing Not Found'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {language === 'hi'
              ? 'यह रूम आईडी उपलब्ध नहीं है या सार्वजनिक रूप से अप्रूव्ड नहीं है।'
              : 'This room ID does not exist or is not publicly available.'}
          </p>
          <Button to="/find-room" variant="primary" size="md" className="mt-6">
            <ArrowLeft className="h-4 w-4" />
            {language === 'hi' ? 'सभी कमरे देखें' : 'Back to Room Discovery'}
          </Button>
        </div>
      </div>
    );
  }

  const saved = isFavourite(room.id);
  const title = language === 'hi' ? room.titleHi : room.title;
  const description = language === 'hi' ? room.descriptionHi : room.description;
  const images = room.gallery && room.gallery.length > 0 ? room.gallery : [room.image];
  const distanceKm = userLocation
    ? calculateDistanceKm(
        userLocation.lat,
        userLocation.lng,
        room.approxCoords?.lat,
        room.approxCoords?.lng
      )
    : null;
  const distText = typeof distanceKm === 'number' ? formatDistance(distanceKm) : null;

  const nearbyRooms = publicRooms
    .filter((item) => item.id !== room.id)
    .map((item) => ({
      ...item,
      distanceKm: calculateDistanceKm(
        room.approxCoords.lat,
        room.approxCoords.lng,
        item.approxCoords.lat,
        item.approxCoords.lng
      ),
    }))
    .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))
    .slice(0, 3);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePrevImg = () => {
    setActiveImage((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImg = () => {
    setActiveImage((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    setReportSubmitted(true);
  };

  return (
    <div className="py-8 lg:py-12">
      <div className="container-app">
        {/* Top Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/find-room"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2A44] transition hover:text-[#14A38B]"
          >
            <ArrowLeft className="h-4 w-4" />
            {language === 'hi' ? 'खोज परिणामों पर वापस जाएँ' : 'Back to Room Search'}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavourite(room.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                saved
                  ? 'border-rose-300 bg-rose-50 text-rose-600'
                  : 'border-[#DCE6EE] bg-white text-[#0B2A44] hover:border-rose-300'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Saved Favourite' : 'Save Favourite'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6EE] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2A44] transition hover:border-[#0B2A44]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#14A38B]" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Link Copied' : 'Share'}
            </button>
            <button
              type="button"
              onClick={() => {
                setReportSubmitted(false);
                setReportOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6EE] bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:border-amber-400 hover:text-amber-700"
            >
              <Flag className="h-3.5 w-3.5" />
              Report Listing
            </button>
          </div>
        </div>

        <DemoNoticeBanner
          compact
          badge="DEMO LISTING"
          message={
            language === 'hi'
              ? 'यह एक सैंपल डेमो लिस्टिंग है — यह वास्तविक मालिक या एडमिन-अप्रूव्ड प्रॉपर्टी नहीं है। मानचित्र पर केवल अनुमानित क्षेत्र दिखाया गया है।'
              : 'This is a clearly labeled DEMO listing — NOT a real owner listing or verified admin-approved property. Only an approximate neighborhood pin is shown on the map.'
          }
          className="mt-5"
        />

        {/* Main Content Grid */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Multi-photo Gallery */}
            <div className="overflow-hidden rounded-2xl border border-[#E2E9F0] bg-white shadow-soft">
              <div className="relative aspect-[16/10] bg-slate-100">
                <img
                  src={images[activeImage]}
                  alt={`${title} photo ${activeImage + 1}`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B2A44] shadow-sm">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    DEMO LISTING
                  </span>
                  <span className="rounded-full bg-[#0B2A44]/85 px-3 py-1 text-xs font-bold text-white">
                    {room.type}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      room.availability === 'Available Now'
                        ? 'bg-[#14A38B] text-white'
                        : 'bg-white text-[#0B2A44]'
                    }`}
                  >
                    {room.availability}
                  </span>
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImg}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0B2A44]/75 p-2 text-white backdrop-blur-sm transition hover:bg-[#14A38B]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImg}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0B2A44]/75 p-2 text-white backdrop-blur-sm transition hover:bg-[#14A38B]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-3 border-t border-[#EDF2F7] p-3">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={`relative h-16 w-24 overflow-hidden rounded-xl border-2 transition ${
                        activeImage === index
                          ? 'border-[#14A38B]'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      aria-label={`Select room photo ${index + 1}`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Room Details Card */}
            <div className="rounded-2xl border border-[#E2E9F0] bg-white p-6 shadow-soft sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#0B2A44] sm:text-3xl">
                    {title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#14A38B]" />
                      {room.locality}, {room.city}
                    </span>
                    {distText && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F3] px-2.5 py-0.5 text-xs font-bold text-[#0E7A68]">
                        <Navigation className="h-3 w-3" />
                        {distText} (from your GPS)
                      </span>
                    )}
                  </div>
                </div>
                <span className="rounded-xl bg-[#E6F6F3] px-3 py-1.5 text-xs font-bold text-[#0E7A68]">
                  {room.furnishing}
                </span>
              </div>

              {/* Specs Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#EDF2F7] py-5 sm:grid-cols-4">
                <div className="rounded-xl bg-[#F5F8FA] p-3">
                  <BedDouble className="h-4 w-4 text-[#14A38B]" />
                  <p className="mt-1.5 text-[11px] font-semibold uppercase text-slate-500">Type</p>
                  <p className="text-sm font-bold text-[#0B2A44]">{room.type}</p>
                </div>
                <div className="rounded-xl bg-[#F5F8FA] p-3">
                  <Bath className="h-4 w-4 text-[#14A38B]" />
                  <p className="mt-1.5 text-[11px] font-semibold uppercase text-slate-500">Bathroom</p>
                  <p className="text-sm font-bold text-[#0B2A44]">{room.bathroom}</p>
                </div>
                <div className="rounded-xl bg-[#F5F8FA] p-3">
                  <Maximize2 className="h-4 w-4 text-[#14A38B]" />
                  <p className="mt-1.5 text-[11px] font-semibold uppercase text-slate-500">Area</p>
                  <p className="text-sm font-bold text-[#0B2A44]">{room.area}</p>
                </div>
                <div className="rounded-xl bg-[#F5F8FA] p-3">
                  <Layers className="h-4 w-4 text-[#14A38B]" />
                  <p className="mt-1.5 text-[11px] font-semibold uppercase text-slate-500">Floor</p>
                  <p className="text-sm font-bold text-[#0B2A44]">{room.floor}</p>
                </div>
              </div>

              {/* Description */}
              <div className="mt-6">
                <h2 className="text-lg font-extrabold text-[#0B2A44]">
                  {language === 'hi' ? 'कमरे का विवरण' : 'Room Description'}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>

              {/* Preference & Availability */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl bg-[#F5F8FA] p-4">
                  <Users className="h-5 w-5 shrink-0 text-[#14A38B]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-500">
                      Gender / Tenant Preference
                    </p>
                    <p className="text-sm font-bold text-[#0B2A44]">{room.genderPreference}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-[#F5F8FA] p-4">
                  <CalendarCheck className="h-5 w-5 shrink-0 text-[#14A38B]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-500">Availability</p>
                    <p className="text-sm font-bold text-[#0B2A44]">{room.availability}</p>
                  </div>
                </div>
              </div>

              {/* Facilities */}
              <div className="mt-6">
                <h2 className="text-lg font-extrabold text-[#0B2A44]">
                  {language === 'hi' ? 'उपलब्ध सुविधाएँ' : 'Facilities'}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {room.facilities.map((facility) => (
                    <span
                      key={facility}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6EE] bg-white px-3.5 py-2 text-sm font-semibold text-[#0B2A44]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#14A38B]" />
                      {facility}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6EE] bg-white px-3.5 py-2 text-sm font-semibold text-[#0B2A44]">
                    <CheckCircle2 className="h-4 w-4 text-[#14A38B]" />
                    {room.bathroom}
                  </span>
                </div>
              </div>

              {/* Nearby Landmarks */}
              <div className="mt-6">
                <h2 className="text-lg font-extrabold text-[#0B2A44]">
                  {language === 'hi' ? 'इलाका और नज़दीकी लैंडमार्क' : 'Locality & Nearby Landmarks'}
                </h2>
                <ul className="mt-3 space-y-2">
                  {room.nearbyLandmarks.map((landmark) => (
                    <li
                      key={landmark}
                      className="flex items-center gap-2 text-sm text-slate-700"
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-[#14A38B]" />
                      {landmark}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Approximate Map Location */}
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-[#0B2A44]">
                {language === 'hi' ? 'अनुमानित मैप लोकेशन' : 'Approximate Map Location'}
              </h2>
              <p className="text-xs text-slate-600">
                {language === 'hi'
                  ? 'मकान मालिक की सुरक्षा के लिए सटीक घर का पता नहीं दिखाया जाता। नीला/हरा घेरा अनुमानित क्षेत्र दर्शाता है।'
                  : 'For owner privacy, the exact street/house address is never publicly exposed. The shaded circle shows the approximate neighborhood area.'}
              </p>
              <RoomMap
                rooms={[room]}
                userLocation={userLocation}
                singleRoomMode
                heightClass="h-[340px]"
              />
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              {/* Rent & Owner Contact Card */}
              <div className="rounded-2xl border border-[#E2E9F0] bg-white p-6 shadow-card">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {language === 'hi' ? 'मासिक किराया (डेमो)' : 'Monthly Rent (Demo)'}
                </p>
                <p className="mt-1 text-3xl font-extrabold text-[#0B2A44]">
                  ₹{room.rent.toLocaleString('en-IN')}
                  <span className="ml-1 text-sm font-medium text-slate-500">
                    {t.recentRooms.perMonth}
                  </span>
                </p>

                <div className="mt-4 space-y-2.5 border-y border-[#EDF2F7] py-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Security Deposit</span>
                    <span className="font-bold text-[#0B2A44]">
                      ₹{room.deposit.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Availability</span>
                    <span className="font-bold text-[#0E7A68]">{room.availability}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Data Source</span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                      Demo Listing
                    </span>
                  </div>
                </div>

                {/* Owner Contact Section */}
                <div className="mt-5">
                  <h2 className="text-sm font-extrabold text-[#0B2A44]">
                    {language === 'hi' ? 'मकान मालिक संपर्क' : 'Owner Contact'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {room.ownerLabel} · Private contact details and exact address are protected.
                  </p>

                  <Button
                    to={`/chat?roomId=${encodeURIComponent(room.id)}`}
                    variant="primary"
                    fullWidth
                    size="lg"
                    className="mt-4"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Chat With Owner
                  </Button>
                  <p className="mt-2 text-center text-[11px] font-medium text-slate-500">
                    Powered by authenticated Socket.IO chat (requires login).
                  </p>

                  <Button
                    to="/find-room"
                    variant="secondary"
                    fullWidth
                    size="md"
                    className="mt-3"
                  >
                    Browse More Rooms
                  </Button>
                </div>

                <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#F5F8FA] p-3 text-xs text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
                  <span>
                    Listing visibility supports <strong className="text-[#0B2A44]">Pending / Approved / Rejected</strong> states for backend moderation.
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Nearby Rooms Section */}
        <section className="mt-14 border-t border-[#E2E9F0] pt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B2A44]">
                {language === 'hi' ? 'आस-पास के अन्य डेमो कमरे' : 'Nearby Demo Rooms'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Ordered by approximate neighborhood proximity to {room.locality}, Patna.
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyRooms.map((item) => (
              <RoomCard key={item.id} room={item} />
            ))}
          </div>
        </section>
      </div>

      {/* Report Listing Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#0B2A44]/55 backdrop-blur-sm"
            onClick={() => setReportOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#0B2A44]">Report Listing</h3>
                <p className="mt-0.5 text-xs text-slate-500">{title}</p>
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-[#F5F8FA] hover:text-[#0B2A44]"
                aria-label="Close report modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {reportSubmitted ? (
              <div className="mt-5 rounded-xl bg-[#E6F6F3] p-4 text-sm text-[#0B2A44]">
                <p className="font-bold">Report Preview Recorded</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  Step 02 notice: No backend moderation API is connected yet, so this report was validated locally only.
                </p>
                <Button
                  variant="navy"
                  size="sm"
                  className="mt-4"
                  onClick={() => setReportOpen(false)}
                >
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="report-reason" className="label-field">
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="input-field"
                  >
                    {REPORT_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="report-note" className="label-field">
                    Additional Details (Optional)
                  </label>
                  <textarea
                    id="report-note"
                    rows={3}
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder="Briefly describe the issue..."
                    className="input-field"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setReportOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="navy" size="sm">
                    Submit Report (Preview)
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

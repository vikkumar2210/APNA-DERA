import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, ShieldAlert, Heart, Navigation } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useFavourites } from '../../context/FavouritesContext';
import { formatDistance } from '../../utils/location';

export default function RoomCard({ room, onHover }) {
  const { language, t } = useLanguage();
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(room.id);

  const title = language === 'hi' ? room.titleHi : room.title;
  const distText =
    typeof room.distanceKm === 'number' ? formatDistance(room.distanceKm) : null;

  return (
    <article
      onMouseEnter={() => onHover && onHover(room.id)}
      onMouseLeave={() => onHover && onHover(null)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E9F0] bg-white shadow-soft transition duration-200 hover:-translate-y-1 hover:border-[#14A38B]/45 hover:shadow-card"
    >
      {/* Photo & Top Badges */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link to={`/room/${room.id}`} className="block h-full w-full">
          <img
            src={room.image}
            alt={`${title} - ${room.locality}, Patna`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {/* Top Left DEMO badge + Right Favourite Button */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-[#0B2A44]/70 via-[#0B2A44]/20 to-transparent p-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0B2A44] shadow-sm">
            <ShieldAlert className="h-3 w-3" />
            {t.recentRooms.demoBadge}
          </span>

          <button
            type="button"
            onClick={() => toggleFavourite(room.id)}
            aria-label={saved ? 'Remove from favourites' : 'Save favourite'}
            aria-pressed={saved}
            className={`pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
              saved
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 text-[#0B2A44] hover:bg-white hover:text-rose-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Left Type + Right Availability */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-[#0B2A44]/80 to-transparent p-3 pt-8">
          <span className="rounded-lg bg-[#0B2A44]/90 px-2.5 py-1 text-[11px] font-bold text-white">
            {room.type}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              room.availability === 'Available Now'
                ? 'bg-[#14A38B] text-white'
                : 'bg-white/90 text-[#0B2A44]'
            }`}
          >
            {room.availability}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Rent & Deposit */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xl font-extrabold text-[#0B2A44]">
              ₹{room.rent.toLocaleString('en-IN')}
              <span className="ml-1 text-xs font-medium text-slate-500">
                {t.recentRooms.perMonth}
              </span>
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              {language === 'hi' ? 'डिपॉज़िट:' : 'Deposit:'} ₹{room.deposit.toLocaleString('en-IN')}
            </p>
          </div>
          <span className="rounded-lg bg-[#E6F6F3] px-2.5 py-1 text-[11px] font-bold text-[#0E7A68]">
            {room.furnishing}
          </span>
        </div>

        {/* Title */}
        <Link to={`/room/${room.id}`} className="mt-2.5 block">
          <h3 className="line-clamp-1 text-base font-bold text-[#0B2A44] transition group-hover:text-[#14A38B]">
            {title}
          </h3>
        </Link>

        {/* Locality & Optional Real Distance */}
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#14A38B]" />
            {room.locality}, Patna
          </span>
          {distText && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F3] px-2 py-0.5 text-[10px] font-bold text-[#0E7A68]">
              <Navigation className="h-2.5 w-2.5" />
              {distText}
            </span>
          )}
        </div>

        {/* Facilities Chips */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-[#F5F8FA] px-2 py-1 text-[10px] font-semibold text-slate-600">
            {room.bathroom}
          </span>
          {room.facilities.slice(0, 3).map((facility) => (
            <span
              key={facility}
              className="rounded-md bg-[#F5F8FA] px-2 py-1 text-[10px] font-semibold text-[#0B2A44]"
            >
              {facility}
            </span>
          ))}
        </div>

        {/* Action Row */}
        <div className="mt-auto pt-4">
          <div className="flex items-center gap-2 border-t border-[#EDF2F7] pt-3.5">
            <Link
              to={`/room/${room.id}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0B2A44] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#14A38B]"
            >
              {t.recentRooms.viewDetails}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => toggleFavourite(room.id)}
              className={`inline-flex h-[38px] items-center justify-center gap-1 rounded-xl border px-3 text-xs font-bold transition ${
                saved
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-[#DCE6EE] bg-white text-[#0B2A44] hover:border-rose-300 hover:text-rose-500'
              }`}
              aria-label={saved ? 'Saved as favourite' : 'Save room'}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

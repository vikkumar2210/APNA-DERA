import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapPin,
  Crosshair,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Search,
  X,
  ChevronDown,
} from 'lucide-react';
import { PATNA_LOCALITIES } from '../../data/localities';
import { useLocationContext } from '../../context/LocationContext';
import { useLanguage } from '../../context/LanguageContext';

export default function LocationPicker({ onLocalityChange, compact = false }) {
  const { language } = useLanguage();
  const {
    city,
    selectedLocality,
    userLocation,
    permissionState,
    locationError,
    selectLocality,
    clearLocation,
    requestCurrentLocation,
  } = useLocationContext();

  const [query, setQuery] = useState(selectedLocality ? selectedLocality.name : '');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    setQuery(selectedLocality ? selectedLocality.name : '');
  }, [selectedLocality]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PATNA_LOCALITIES;
    return PATNA_LOCALITIES.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.nameHi.includes(query.trim()) ||
        loc.landmark.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = (loc) => {
    selectLocality(loc);
    setQuery(loc.name);
    setOpen(false);
    if (onLocalityChange) onLocalityChange(loc);
  };

  const handleClearLocality = () => {
    selectLocality(null);
    setQuery('');
    if (onLocalityChange) onLocalityChange(null);
  };

  return (
    <div className={`rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-soft ${compact ? '' : 'sm:p-5'}`}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* City Badge + Autocomplete */}
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#DCE6EE] bg-[#F5F8FA] px-3.5 py-2.5 text-sm font-bold text-[#0B2A44]">
            <MapPin className="h-4 w-4 text-[#14A38B]" />
            <span>{city}</span>
          </div>

          {/* Searchable Locality Autocomplete */}
          <div ref={wrapperRef} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              placeholder={
                language === 'hi'
                  ? 'पटना का इलाका खोजें (जैसे Kankarbagh, Boring Road...)'
                  : 'Search Patna locality (e.g. Kankarbagh, Boring Road...)'
              }
              aria-label="Search Patna locality with autocomplete"
              aria-expanded={open}
              aria-autocomplete="list"
              className="input-field py-2.5 pl-10 pr-16 font-medium"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {(query || selectedLocality) && (
                <button
                  type="button"
                  onClick={handleClearLocality}
                  className="rounded-lg p-1 text-slate-400 hover:bg-[#F5F8FA] hover:text-[#0B2A44]"
                  aria-label="Clear selected locality"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="rounded-lg p-1 text-slate-400 hover:bg-[#F5F8FA] hover:text-[#0B2A44]"
                aria-label="Toggle locality list"
              >
                <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {open && (
              <ul
                role="listbox"
                className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-[#DCE6EE] bg-white p-1.5 shadow-elevated"
              >
                <li>
                  <button
                    type="button"
                    onClick={handleClearLocality}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                      !selectedLocality
                        ? 'bg-[#E6F6F3] font-bold text-[#0E7A68]'
                        : 'text-[#0B2A44] hover:bg-[#F5F8FA]'
                    }`}
                  >
                    <span>
                      {language === 'hi' ? 'पटना के सभी इलाके' : 'All Patna Localities'}
                    </span>
                    <span className="text-xs text-slate-500">12 areas</span>
                  </button>
                </li>
                {suggestions.length > 0 ? (
                  suggestions.map((loc) => {
                    const isSelected = selectedLocality?.id === loc.id;
                    return (
                      <li key={loc.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(loc)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition ${
                            isSelected
                              ? 'bg-[#E6F6F3] text-[#0E7A68]'
                              : 'text-[#0B2A44] hover:bg-[#F5F8FA]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">
                              {language === 'hi' ? `${loc.nameHi} · ${loc.name}` : loc.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {language === 'hi' ? loc.landmarkHi : loc.landmark}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#F5F8FA] px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {language === 'hi' ? loc.tagHi : loc.tag}
                          </span>
                        </button>
                      </li>
                    );
                  })
                ) : (
                  <li className="px-4 py-4 text-center text-xs text-slate-500">
                    {language === 'hi'
                      ? 'कोई मिलता-जुलता पटना इलाका नहीं मिला।'
                      : 'No matching Patna locality found.'}
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>

        {/* Use Current Location Button */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={requestCurrentLocation}
            disabled={permissionState === 'requesting'}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B2A44] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#133D61] disabled:cursor-wait disabled:opacity-75 sm:flex-none"
          >
            {permissionState === 'requesting' ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#5EEAD4]" />
            ) : (
              <Crosshair className="h-4 w-4 text-[#5EEAD4]" />
            )}
            <span>
              {permissionState === 'requesting'
                ? language === 'hi'
                  ? 'लोकेशन जाँची जा रही है...'
                  : 'Detecting Location...'
                : language === 'hi'
                  ? 'मेरी वर्तमान लोकेशन'
                  : 'Use Current Location'}
            </span>
          </button>

          {(selectedLocality || userLocation) && (
            <button
              type="button"
              onClick={() => {
                clearLocation();
                setQuery('');
                if (onLocalityChange) onLocalityChange(null);
              }}
              className="rounded-xl border border-[#DCE6EE] px-3 py-2.5 text-xs font-bold text-slate-600 transition hover:border-[#0B2A44] hover:text-[#0B2A44]"
            >
              {language === 'hi' ? 'रीसेट' : 'Reset'}
            </button>
          )}
        </div>
      </div>

      {/* Geolocation Status Messages */}
      {permissionState === 'granted' && userLocation && (
        <div
          role="status"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#14A38B]/30 bg-[#E6F6F3] px-3.5 py-2.5 text-xs font-medium text-[#0B2A44]"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14A38B]" />
            {language === 'hi'
              ? 'आपकी लोकेशन अनुमति मिल गई है — अब दूरी के अनुसार क्रमबद्ध करना उपलब्ध है।'
              : 'Current location detected via browser GPS — approximate distances to demo rooms are now calculated.'}
          </span>
          <span className="font-mono text-[11px] text-[#0E7A68]">
            {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
          </span>
        </div>
      )}

      {(permissionState === 'denied' ||
        permissionState === 'unsupported' ||
        permissionState === 'error') &&
        locationError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">
                {permissionState === 'denied'
                  ? language === 'hi'
                    ? 'लोकेशन अनुमति अस्वीकार की गई'
                    : 'Location Permission Denied'
                  : language === 'hi'
                    ? 'लोकेशन उपलब्ध नहीं है'
                    : 'Location Unavailable'}
              </p>
              <p className="mt-0.5">{locationError}</p>
            </div>
          </div>
        )}
    </div>
  );
}

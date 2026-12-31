import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Home, Wallet, Search, CalendarCheck } from 'lucide-react';
import {
  PATNA_LOCALITIES,
  ROOM_TYPES,
  BUDGET_RANGES,
  AVAILABILITY_OPTIONS,
} from '../../data/localities';
import { useLanguage } from '../../context/LanguageContext';
import { useLocationContext } from '../../context/LocationContext';

export default function SearchBar() {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { selectLocality } = useLocationContext();

  const [localityInput, setLocalityInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [roomType, setRoomType] = useState('');
  const [budget, setBudget] = useState('');
  const [availability, setAvailability] = useState('');

  const filteredLocalities = useMemo(() => {
    const q = localityInput.trim().toLowerCase();
    if (!q) return PATNA_LOCALITIES;
    return PATNA_LOCALITIES.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) || loc.nameHi.includes(localityInput.trim())
    );
  }, [localityInput]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('city', 'Patna, Bihar');

    if (localityInput.trim()) {
      const match = PATNA_LOCALITIES.find(
        (loc) =>
          loc.name.toLowerCase() === localityInput.trim().toLowerCase() ||
          loc.nameHi === localityInput.trim()
      );
      const chosen = match ? match.name : localityInput.trim();
      params.set('locality', chosen);
      if (match) selectLocality(match);
    }
    if (roomType) params.set('type', roomType);
    if (availability) params.set('availability', availability);
    if (budget && budget.includes('-')) {
      const [minR, maxR] = budget.split('-');
      if (Number(minR) > 0) params.set('minRent', minR);
      if (Number(maxR) < 99999) params.set('maxRent', maxR);
    }

    navigate(`/find-room?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-2xl border border-[#DCE6EE] bg-white p-3.5 shadow-elevated sm:p-4"
      aria-label="Search rooms in Patna"
    >
      <div className="grid gap-3 md:grid-cols-12 md:items-end">
        {/* Locality Autocomplete */}
        <div className="relative md:col-span-4">
          <label
            htmlFor="hero-search-locality"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0B2A44]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#14A38B]" />
            {t.search.localityLabel}
          </label>
          <input
            id="hero-search-locality"
            type="text"
            value={localityInput}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            onChange={(e) => {
              setLocalityInput(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder={t.search.localityAll}
            className="input-field py-3 font-medium"
          />
          {showSuggestions && (
            <ul className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-[#DCE6EE] bg-white p-1 shadow-elevated">
              {filteredLocalities.map((loc) => (
                <li key={loc.id}>
                  <button
                    type="button"
                    onMouseDown={() => {
                      setLocalityInput(loc.name);
                      selectLocality(loc);
                      setShowSuggestions(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#0B2A44] hover:bg-[#E6F6F3] hover:text-[#0E7A68]"
                  >
                    <span>{language === 'hi' ? `${loc.nameHi} (${loc.name})` : loc.name}</span>
                    <span className="text-[10px] text-slate-400">Patna</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Room Type */}
        <div className="md:col-span-2">
          <label
            htmlFor="hero-search-type"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0B2A44]"
          >
            <Home className="h-3.5 w-3.5 text-[#14A38B]" />
            {t.search.typeLabel}
          </label>
          <select
            id="hero-search-type"
            value={roomType}
            onChange={(e) => setRoomType(e.target.value)}
            className="input-field py-3 font-medium"
          >
            <option value="">{t.search.typeAll}</option>
            {ROOM_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {language === 'hi' ? item.labelHi : item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Budget */}
        <div className="md:col-span-2">
          <label
            htmlFor="hero-search-budget"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0B2A44]"
          >
            <Wallet className="h-3.5 w-3.5 text-[#14A38B]" />
            {t.search.budgetLabel}
          </label>
          <select
            id="hero-search-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="input-field py-3 font-medium"
          >
            {BUDGET_RANGES.map((item) => (
              <option key={item.value || 'any'} value={item.value}>
                {language === 'hi' ? item.labelHi : item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Availability */}
        <div className="md:col-span-2">
          <label
            htmlFor="hero-search-avail"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0B2A44]"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-[#14A38B]" />
            {language === 'hi' ? 'उपलब्धता' : 'Availability'}
          </label>
          <select
            id="hero-search-avail"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="input-field py-3 font-medium"
          >
            <option value="">{language === 'hi' ? 'सभी' : 'Any'}</option>
            {AVAILABILITY_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {language === 'hi' ? item.labelHi : item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Search Button */}
        <div className="md:col-span-2">
          <button
            type="submit"
            className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#14A38B] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#108974] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14A38B] focus-visible:ring-offset-2"
          >
            <Search className="h-4 w-4" />
            <span>{t.search.button}</span>
          </button>
        </div>
      </div>
    </form>
  );
}

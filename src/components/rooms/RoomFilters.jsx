import { useEffect, useState } from 'react';
import { SlidersHorizontal, RotateCcw, X, Check } from 'lucide-react';
import {
  SUPPORTED_CITIES,
  PATNA_LOCALITIES,
  ROOM_TYPES,
  FURNISHING_OPTIONS,
  BATHROOM_OPTIONS,
  FACILITY_OPTIONS,
  GENDER_PREFERENCES,
  AVAILABILITY_OPTIONS,
} from '../../data/localities';
import { useLanguage } from '../../context/LanguageContext';

export const EMPTY_FILTERS = {
  city: 'Patna, Bihar',
  locality: '',
  minRent: '',
  maxRent: '',
  type: '',
  furnishing: '',
  bathroom: '',
  facilities: [],
  gender: '',
  availability: '',
};

export default function RoomFilters({
  appliedFilters,
  onApply,
  onClearAll,
  isDrawer = false,
  onCloseDrawer,
}) {
  const { language } = useLanguage();
  const [draft, setDraft] = useState(appliedFilters);

  useEffect(() => {
    setDraft(appliedFilters);
  }, [appliedFilters]);

  const setField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const toggleFacility = (facility) => {
    setDraft((prev) => {
      const exists = prev.facilities.includes(facility);
      return {
        ...prev,
        facilities: exists
          ? prev.facilities.filter((f) => f !== facility)
          : [...prev.facilities, facility],
      };
    });
  };

  const handleApply = (e) => {
    e.preventDefault();
    onApply(draft);
    if (onCloseDrawer) onCloseDrawer();
  };

  const handleClear = () => {
    setDraft(EMPTY_FILTERS);
    onClearAll();
    if (onCloseDrawer) onCloseDrawer();
  };

  return (
    <form
      onSubmit={handleApply}
      className={`flex flex-col ${isDrawer ? 'h-full bg-white' : 'rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft'}`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 ${
          isDrawer ? 'border-b border-[#E2E9F0] px-5 py-4' : 'border-b border-[#EDF2F7] pb-3.5'
        }`}
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#14A38B]" />
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#0B2A44]">
            {language === 'hi' ? 'एडवांस फ़िल्टर' : 'Search Filters'}
          </h2>
        </div>
        {isDrawer ? (
          <button
            type="button"
            onClick={onCloseDrawer}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-[#F5F8FA] hover:text-[#0B2A44]"
            aria-label="Close filter drawer"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#14A38B] hover:text-[#0B2A44]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {language === 'hi' ? 'रीसेट' : 'Clear'}
          </button>
        )}
      </div>

      {/* Scrollable Filter Fields */}
      <div className={`space-y-5 ${isDrawer ? 'flex-1 overflow-y-auto px-5 py-5' : 'mt-5'}`}>
        {/* City */}
        <div>
          <label htmlFor="f-city" className="mb-1.5 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'शहर' : 'City'}
          </label>
          <select
            id="f-city"
            value={draft.city}
            onChange={(e) => setField('city', e.target.value)}
            className="input-field py-2 text-xs font-semibold"
          >
            {SUPPORTED_CITIES.map((c) => (
              <option key={c.value} value={c.value}>
                {language === 'hi' ? c.labelHi : c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Locality */}
        <div>
          <label htmlFor="f-locality" className="mb-1.5 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'पटना का इलाका' : 'Locality'}
          </label>
          <select
            id="f-locality"
            value={draft.locality}
            onChange={(e) => setField('locality', e.target.value)}
            className="input-field py-2 text-xs font-semibold"
          >
            <option value="">{language === 'hi' ? 'सभी इलाके' : 'All Patna Localities'}</option>
            {PATNA_LOCALITIES.map((loc) => (
              <option key={loc.id} value={loc.name}>
                {language === 'hi' ? `${loc.nameHi} (${loc.name})` : loc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Min / Max Rent */}
        <div>
          <span className="mb-1.5 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'मासिक किराया (₹)' : 'Monthly Rent (₹)'}
          </span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="f-min-rent" className="sr-only">
                Minimum rent
              </label>
              <input
                id="f-min-rent"
                type="number"
                min="0"
                step="500"
                value={draft.minRent}
                onChange={(e) => setField('minRent', e.target.value)}
                placeholder="Min ₹"
                className="input-field py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="f-max-rent" className="sr-only">
                Maximum rent
              </label>
              <input
                id="f-max-rent"
                type="number"
                min="0"
                step="500"
                value={draft.maxRent}
                onChange={(e) => setField('maxRent', e.target.value)}
                placeholder="Max ₹"
                className="input-field py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Room Type */}
        <div>
          <span className="mb-2 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'कमरे का प्रकार' : 'Room Type'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ROOM_TYPES.map((item) => {
              const active = draft.type === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setField('type', active ? '' : item.value)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? 'border-[#14A38B] bg-[#14A38B] text-white'
                      : 'border-[#DCE6EE] bg-[#F5F8FA] text-[#0B2A44] hover:border-[#14A38B]'
                  }`}
                >
                  {language === 'hi' ? item.labelHi : item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Furnishing */}
        <div>
          <span className="mb-2 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'फर्निशिंग स्थिति' : 'Furnishing'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {FURNISHING_OPTIONS.map((item) => {
              const active = draft.furnishing === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setField('furnishing', active ? '' : item.value)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? 'border-[#0B2A44] bg-[#0B2A44] text-white'
                      : 'border-[#DCE6EE] bg-[#F5F8FA] text-[#0B2A44] hover:border-[#0B2A44]'
                  }`}
                >
                  {language === 'hi' ? item.labelHi : item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bathroom */}
        <div>
          <span className="mb-2 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'बाथरूम' : 'Bathroom'}
          </span>
          <div className="grid grid-cols-1 gap-1.5">
            {BATHROOM_OPTIONS.map((item) => {
              const active = draft.bathroom === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setField('bathroom', active ? '' : item.value)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'border-[#14A38B] bg-[#E6F6F3] text-[#0E7A68]'
                      : 'border-[#DCE6EE] bg-white text-[#0B2A44] hover:bg-[#F5F8FA]'
                  }`}
                >
                  <span>{language === 'hi' ? item.labelHi : item.label}</span>
                  {active && <Check className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Facilities */}
        <div>
          <span className="mb-2 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'सुविधाएँ' : 'Facilities'}
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {FACILITY_OPTIONS.map((item) => {
              const checked = draft.facilities.includes(item.value);
              return (
                <label
                  key={item.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition ${
                    checked
                      ? 'border-[#14A38B] bg-[#E6F6F3] text-[#0E7A68]'
                      : 'border-[#DCE6EE] bg-white text-[#0B2A44] hover:bg-[#F5F8FA]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFacility(item.value)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#14A38B] focus:ring-[#14A38B]"
                  />
                  <span>{language === 'hi' ? item.labelHi : item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Gender Preference */}
        <div>
          <label htmlFor="f-gender" className="mb-1.5 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'पसंदीदा किरायेदार (लिंग/परिवार)' : 'Gender / Tenant Preference'}
          </label>
          <select
            id="f-gender"
            value={draft.gender}
            onChange={(e) => setField('gender', e.target.value)}
            className="input-field py-2 text-xs font-semibold"
          >
            <option value="">{language === 'hi' ? 'सभी' : 'All Preferences'}</option>
            {GENDER_PREFERENCES.map((item) => (
              <option key={item.value} value={item.value}>
                {language === 'hi' ? item.labelHi : item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Availability */}
        <div>
          <label htmlFor="f-availability" className="mb-1.5 block text-xs font-bold text-[#0B2A44]">
            {language === 'hi' ? 'उपलब्धता' : 'Availability'}
          </label>
          <select
            id="f-availability"
            value={draft.availability}
            onChange={(e) => setField('availability', e.target.value)}
            className="input-field py-2 text-xs font-semibold"
          >
            <option value="">{language === 'hi' ? 'सभी स्थितियाँ' : 'Any Availability'}</option>
            {AVAILABILITY_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {language === 'hi' ? item.labelHi : item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Footer Buttons: Apply & Clear All */}
      <div
        className={`grid grid-cols-2 gap-2.5 ${
          isDrawer
            ? 'border-t border-[#E2E9F0] bg-[#F5F8FA] px-5 py-4'
            : 'mt-6 border-t border-[#EDF2F7] pt-4'
        }`}
      >
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD6E2] bg-white px-3 py-2.5 text-xs font-bold text-[#0B2A44] transition hover:border-[#0B2A44]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {language === 'hi' ? 'सब हटाएँ' : 'Clear All'}
        </button>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14A38B] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#108974]"
        >
          <Check className="h-3.5 w-3.5" />
          {language === 'hi' ? 'लागू करें' : 'Apply Filters'}
        </button>
      </div>
    </form>
  );
}

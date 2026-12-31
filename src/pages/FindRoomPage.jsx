import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Map as MapIcon,
  LayoutGrid,
  Columns2,
  ArrowUpDown,
  RotateCcw,
  Navigation,
  MapPin,
  Heart,
} from 'lucide-react';
import { DEMO_ROOMS } from '../data/demoRooms';
import { findLocalityByName, PATNA_LOCALITIES } from '../data/localities';
import { calculateDistanceKm, getPubliclyVisibleRooms } from '../utils/location';
import { useLocationContext } from '../context/LocationContext';
import { useFavourites } from '../context/FavouritesContext';
import { useLanguage } from '../context/LanguageContext';
import LocationPicker from '../components/location/LocationPicker';
import RoomMap from '../components/location/RoomMap';
import RoomFilters, { EMPTY_FILTERS } from '../components/rooms/RoomFilters';
import RoomCard from '../components/rooms/RoomCard';
import DemoNoticeBanner from '../components/common/DemoNoticeBanner';

function filtersFromParams(params) {
  const facilitiesRaw = params.get('facilities') || '';
  return {
    city: params.get('city') || 'Patna, Bihar',
    locality: params.get('locality') || '',
    minRent: params.get('minRent') || '',
    maxRent: params.get('maxRent') || '',
    type: params.get('type') || '',
    furnishing: params.get('furnishing') || '',
    bathroom: params.get('bathroom') || '',
    facilities: facilitiesRaw ? facilitiesRaw.split(',').filter(Boolean) : [],
    gender: params.get('gender') || '',
    availability: params.get('availability') || '',
  };
}

function countActiveFilters(filters) {
  let count = 0;
  if (filters.locality) count += 1;
  if (filters.minRent) count += 1;
  if (filters.maxRent) count += 1;
  if (filters.type) count += 1;
  if (filters.furnishing) count += 1;
  if (filters.bathroom) count += 1;
  if (filters.facilities.length > 0) count += filters.facilities.length;
  if (filters.gender) count += 1;
  if (filters.availability) count += 1;
  return count;
}

export default function FindRoomPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  const { selectedLocality, userLocation, selectLocality } = useLocationContext();
  const { favouriteIds } = useFavourites();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedRoomId, setFocusedRoomId] = useState(null);
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);

  const appliedFilters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const sort = searchParams.get('sort') || 'recent';
  const viewMode = searchParams.get('view') || 'grid'; // grid | split | map
  const activeFilterCount = countActiveFilters(appliedFilters);

  // Sync URL locality param into LocationContext when navigating from homepage/footer
  useEffect(() => {
    if (appliedFilters.locality) {
      const matched = findLocalityByName(appliedFilters.locality);
      if (matched && matched.id !== selectedLocality?.id) {
        selectLocality(matched);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedFilters.locality]);

  const syncFiltersToUrl = (nextFilters, nextSort = sort, nextView = viewMode) => {
    const params = new URLSearchParams();
    if (nextFilters.city && nextFilters.city !== 'Patna, Bihar') params.set('city', nextFilters.city);
    if (nextFilters.locality) params.set('locality', nextFilters.locality);
    if (nextFilters.minRent) params.set('minRent', nextFilters.minRent);
    if (nextFilters.maxRent) params.set('maxRent', nextFilters.maxRent);
    if (nextFilters.type) params.set('type', nextFilters.type);
    if (nextFilters.furnishing) params.set('furnishing', nextFilters.furnishing);
    if (nextFilters.bathroom) params.set('bathroom', nextFilters.bathroom);
    if (nextFilters.facilities.length > 0) {
      params.set('facilities', nextFilters.facilities.join(','));
    }
    if (nextFilters.gender) params.set('gender', nextFilters.gender);
    if (nextFilters.availability) params.set('availability', nextFilters.availability);
    if (nextSort && nextSort !== 'recent') params.set('sort', nextSort);
    if (nextView && nextView !== 'grid') params.set('view', nextView);

    setIsLoading(true);
    setSearchParams(params, { replace: true });
    setTimeout(() => setIsLoading(false), 180);
  };

  const handleApplyFilters = (nextFilters) => {
    selectLocality(nextFilters.locality || null);
    syncFiltersToUrl(nextFilters);
  };

  const handleClearAll = () => {
    setShowFavouritesOnly(false);
    selectLocality(null);
    syncFiltersToUrl(EMPTY_FILTERS, 'recent', viewMode);
  };

  const handleLocalityPickerChange = (loc) => {
    const nextFilters = { ...appliedFilters, locality: loc ? loc.name : '' };
    syncFiltersToUrl(nextFilters);
  };

  const handleSortChange = (nextSort) => {
    syncFiltersToUrl(appliedFilters, nextSort, viewMode);
  };

  const handleViewChange = (nextView) => {
    syncFiltersToUrl(appliedFilters, sort, nextView);
  };

  // Security rule: strictly exclude Pending/Rejected rooms from public discovery
  const publicRooms = useMemo(() => getPubliclyVisibleRooms(DEMO_ROOMS), []);

  // Attach real Haversine distance ONLY when user granted GPS coordinates
  const roomsWithDistance = useMemo(() => {
    return publicRooms.map((room) => {
      const distanceKm = userLocation
        ? calculateDistanceKm(
            userLocation.lat,
            userLocation.lng,
            room.approxCoords?.lat,
            room.approxCoords?.lng
          )
        : null;
      return { ...room, distanceKm };
    });
  }, [publicRooms, userLocation]);

  // Apply search filters & sorting
  const filteredRooms = useMemo(() => {
    const minR = appliedFilters.minRent ? Number(appliedFilters.minRent) : 0;
    const maxR = appliedFilters.maxRent ? Number(appliedFilters.maxRent) : Infinity;

    const list = roomsWithDistance.filter((room) => {
      if (showFavouritesOnly && !favouriteIds.includes(room.id)) return false;
      if (
        appliedFilters.locality &&
        room.locality.toLowerCase() !== appliedFilters.locality.toLowerCase()
      ) {
        return false;
      }
      if (room.rent < minR || room.rent > maxR) return false;
      if (appliedFilters.type && room.type !== appliedFilters.type) return false;
      if (appliedFilters.furnishing && room.furnishing !== appliedFilters.furnishing) return false;
      if (appliedFilters.bathroom && room.bathroom !== appliedFilters.bathroom) return false;
      if (
        appliedFilters.gender &&
        appliedFilters.gender !== 'Any' &&
        room.genderPreference !== appliedFilters.gender &&
        room.genderPreference !== 'Any'
      ) {
        return false;
      }
      if (appliedFilters.availability && room.availability !== appliedFilters.availability) {
        return false;
      }
      if (appliedFilters.facilities.length > 0) {
        const hasAll = appliedFilters.facilities.every((f) => room.facilities.includes(f));
        if (!hasAll) return false;
      }
      return true;
    });

    if (sort === 'rent-low') return [...list].sort((a, b) => a.rent - b.rent);
    if (sort === 'rent-high') return [...list].sort((a, b) => b.rent - a.rent);
    if (sort === 'distance' && userLocation) {
      return [...list].sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }
    return [...list].sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
  }, [roomsWithDistance, appliedFilters, sort, userLocation, showFavouritesOnly, favouriteIds]);

  // Nearby Room Discovery row (only real GPS proximity OR same selected locality)
  const nearbySuggestions = useMemo(() => {
    if (userLocation) {
      return [...roomsWithDistance]
        .filter((r) => typeof r.distanceKm === 'number')
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 3);
    }
    if (selectedLocality) {
      return roomsWithDistance
        .filter((r) => r.locality.toLowerCase() === selectedLocality.name.toLowerCase())
        .slice(0, 3);
    }
    return [];
  }, [roomsWithDistance, userLocation, selectedLocality]);

  const effectiveLocalityObj =
    findLocalityByName(appliedFilters.locality) || selectedLocality || null;

  return (
    <div className="py-8 lg:py-12">
      <div className="container-app">
        {/* Page Heading */}
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E6F6F3] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0E7A68]">
            <MapPin className="h-3.5 w-3.5" />
            STEP 02 · Location-Based Room Discovery
          </span>
          <h1 className="text-3xl font-extrabold text-[#0B2A44] sm:text-4xl">
            {language === 'hi'
              ? 'पटना में अपने आस-पास कमरा खोजें'
              : 'Discover Rooms Around You in Patna'}
          </h1>
          <p className="max-w-3xl text-sm text-slate-600 sm:text-base">
            {language === 'hi'
              ? 'अपनी वर्तमान लोकेशन का उपयोग करें या पटना के 12 प्रमुख इलाकों में से चुनें और मानचित्र पर अनुमानित लोकेशन देखें।'
              : 'Detect your current location via browser GPS or pick manually from 12 Patna localities. View approximate pins on OpenStreetMap.'}
          </p>
        </div>

        {/* Location Picker (GPS + Autocomplete) */}
        <div className="mt-5">
          <LocationPicker onLocalityChange={handleLocalityPickerChange} />
        </div>

        {/* Demo Honesty Banner */}
        <DemoNoticeBanner
          compact
          badge="DEMO LISTINGS ONLY"
          message={
            language === 'hi'
              ? 'नीचे दिखाई गई सभी लिस्टिंग डेमो डेटा हैं — ये वास्तविक मालिक या एडमिन-अप्रूव्ड प्रॉपर्टी नहीं हैं। पेंडिंग/रिजेक्टेड रिकॉर्ड सार्वजनिक रूप से छिपाए गए हैं।'
              : 'Listings below use clearly labeled demo data and are NOT real owner or admin-approved properties. Public view enforces Approved-only status filtering.'
          }
          className="mt-4"
        />

        {/* Quick Locality Chips */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => handleLocalityPickerChange(null)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              !appliedFilters.locality
                ? 'bg-[#0B2A44] text-white'
                : 'border border-[#DCE6EE] bg-white text-[#0B2A44] hover:border-[#14A38B]'
            }`}
          >
            {language === 'hi' ? 'सभी (12)' : 'All Patna (12)'}
          </button>
          {PATNA_LOCALITIES.map((loc) => {
            const active =
              appliedFilters.locality.toLowerCase() === loc.name.toLowerCase();
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleLocalityPickerChange(active ? null : loc)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#14A38B] text-white'
                    : 'border border-[#DCE6EE] bg-white text-[#0B2A44] hover:border-[#14A38B]'
                }`}
              >
                {language === 'hi' ? loc.nameHi : loc.name}
              </button>
            );
          })}
        </div>

        {/* Main Layout: Sidebar Filters (Desktop) + Results/Map */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24">
              <RoomFilters
                appliedFilters={appliedFilters}
                onApply={handleApplyFilters}
                onClearAll={handleClearAll}
              />
            </div>
          </aside>

          {/* Right Main Area */}
          <div className="lg:col-span-9 space-y-5">
            {/* Toolbar: Result Count, Mobile Filters Trigger, Favourites, Sort, Map/List Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE6EE] bg-white p-3.5 shadow-soft">
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Mobile Filter Drawer Trigger */}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2A44] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#133D61] lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  <span>{language === 'hi' ? 'फ़िल्टर' : 'Filters'}</span>
                  {activeFilterCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-[#14A38B] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <p className="text-sm font-extrabold text-[#0B2A44]">
                  {filteredRooms.length}{' '}
                  <span className="font-semibold text-slate-600">
                    {language === 'hi'
                      ? 'डेमो कमरे मिले'
                      : filteredRooms.length === 1
                        ? 'demo room'
                        : 'demo rooms'}
                  </span>
                </p>

                {/* Favourites Toggle */}
                <button
                  type="button"
                  onClick={() => setShowFavouritesOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    showFavouritesOnly
                      ? 'border-rose-300 bg-rose-50 text-rose-600'
                      : 'border-[#DCE6EE] bg-[#F5F8FA] text-[#0B2A44] hover:border-rose-300'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${showFavouritesOnly ? 'fill-current' : ''}`} />
                  <span>Saved ({favouriteIds.length})</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Sort Dropdown */}
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6EE] bg-[#F5F8FA] px-2.5 py-1.5">
                  <ArrowUpDown className="h-3.5 w-3.5 text-[#14A38B]" />
                  <select
                    value={sort}
                    onChange={(e) => handleSortChange(e.target.value)}
                    aria-label="Sort rooms"
                    className="bg-transparent text-xs font-bold text-[#0B2A44] focus:outline-none"
                  >
                    <option value="recent">
                      {language === 'hi' ? 'हाल ही में जोड़े गए' : 'Recently Added'}
                    </option>
                    <option value="distance" disabled={!userLocation}>
                      {userLocation
                        ? language === 'hi'
                          ? 'दूरी: सबसे नज़दीक'
                          : 'Nearest First (GPS)'
                        : language === 'hi'
                          ? 'दूरी (GPS आवश्यक)'
                          : 'Nearest First (Requires GPS)'}
                    </option>
                    <option value="rent-low">
                      {language === 'hi' ? 'किराया: कम से अधिक' : 'Lowest Rent'}
                    </option>
                    <option value="rent-high">
                      {language === 'hi' ? 'किराया: अधिक से कम' : 'Highest Rent'}
                    </option>
                  </select>
                </div>

                {/* View Mode Toggle */}
                <div className="inline-flex rounded-xl border border-[#DCE6EE] bg-[#F5F8FA] p-1" role="group" aria-label="Map and list view toggle">
                  <button
                    type="button"
                    onClick={() => handleViewChange('grid')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      viewMode === 'grid'
                        ? 'bg-white text-[#0B2A44] shadow-sm'
                        : 'text-slate-600 hover:text-[#0B2A44]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleViewChange('split')}
                    className={`hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition md:inline-flex ${
                      viewMode === 'split'
                        ? 'bg-white text-[#0B2A44] shadow-sm'
                        : 'text-slate-600 hover:text-[#0B2A44]'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" />
                    <span>Split</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleViewChange('map')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      viewMode === 'map'
                        ? 'bg-white text-[#0B2A44] shadow-sm'
                        : 'text-slate-600 hover:text-[#0B2A44]'
                    }`}
                  >
                    <MapIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Map</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Loading Shimmer */}
            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-2xl border border-[#E2E9F0] bg-white p-4"
                  >
                    <div className="h-44 rounded-xl bg-slate-200" />
                    <div className="mt-4 h-5 w-1/2 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-3/4 rounded bg-slate-100" />
                    <div className="mt-4 h-9 w-full rounded-xl bg-slate-200" />
                  </div>
                ))}
              </div>
            ) : viewMode === 'map' ? (
              /* Full Map View */
              <RoomMap
                rooms={filteredRooms}
                selectedLocality={effectiveLocalityObj}
                userLocation={userLocation}
                focusedRoomId={focusedRoomId}
                heightClass="h-[520px] sm:h-[600px]"
              />
            ) : viewMode === 'split' ? (
              /* Split Map + List View */
              <div className="grid gap-5 xl:grid-cols-12">
                <div className="xl:col-span-6">
                  {filteredRooms.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                      {filteredRooms.map((room) => (
                        <RoomCard
                          key={room.id}
                          room={room}
                          onHover={setFocusedRoomId}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState onReset={handleClearAll} language={language} />
                  )}
                </div>
                <div className="xl:col-span-6">
                  <div className="sticky top-24">
                    <RoomMap
                      rooms={filteredRooms}
                      selectedLocality={effectiveLocalityObj}
                      userLocation={userLocation}
                      focusedRoomId={focusedRoomId}
                      heightClass="h-[540px]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Grid List View */
              <>
                {filteredRooms.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredRooms.map((room) => (
                      <RoomCard
                        key={room.id}
                        room={room}
                        onHover={setFocusedRoomId}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState onReset={handleClearAll} language={language} />
                )}
              </>
            )}

            {/* Nearby Room Discovery Section (ONLY real GPS proximity or selected locality) */}
            {nearbySuggestions.length > 0 && viewMode !== 'map' && (
              <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2A44]">
                      <Navigation className="h-4 w-4 text-[#14A38B]" />
                      {userLocation
                        ? language === 'hi'
                          ? 'आपकी लोकेशन के सबसे नज़दीक डेमो कमरे'
                          : 'Nearest Demo Rooms (Based on Browser GPS)'
                        : language === 'hi'
                          ? `${selectedLocality?.nameHi || selectedLocality?.name} के आस-पास डेमो कमरे`
                          : `Demo Rooms in ${selectedLocality?.name}`}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {userLocation
                        ? 'Sorted using real Haversine distance against approximate neighborhood coordinates.'
                        : 'Filtered by your selected Patna locality. Enable GPS above to sort by distance.'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {nearbySuggestions.map((room) => (
                    <RoomCard key={`nearby-${room.id}`} room={room} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0B2A44]/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-sm flex-col shadow-elevated">
            <RoomFilters
              appliedFilters={appliedFilters}
              onApply={handleApplyFilters}
              onClearAll={handleClearAll}
              isDrawer
              onCloseDrawer={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ onReset, language }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#CBD6E2] bg-white px-6 py-16 text-center">
      <MapPin className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-lg font-extrabold text-[#0B2A44]">
        {language === 'hi'
          ? 'कोई डेमो कमरा नहीं मिला'
          : 'No demo rooms match your current filters'}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
        {language === 'hi'
          ? 'कृपया किराया सीमा, सुविधाएँ या इलाका बदलकर देखें।'
          : 'Try broadening your rent range, unchecking a facility, or clearing all filters to view all 12 Patna demo rooms.'}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#14A38B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#108974]"
      >
        <RotateCcw className="h-4 w-4" />
        {language === 'hi' ? 'सभी फ़िल्टर हटाएँ' : 'Clear All Filters'}
      </button>
    </div>
  );
}

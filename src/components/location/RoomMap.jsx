import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ShieldAlert, MapPin, ArrowRight, WifiOff, Info } from 'lucide-react';
import { DEFAULT_CITY } from '../../data/localities';
import { formatCompactRent, formatDistance } from '../../utils/location';
import { useLanguage } from '../../context/LanguageContext';

function createPriceIcon(rent, isActive) {
  return L.divIcon({
    className: 'apna-price-marker',
    html: `<span class="apna-price-pill ${isActive ? 'is-active' : ''}">${formatCompactRent(rent)}</span>`,
    iconSize: [58, 28],
    iconAnchor: [29, 14],
    popupAnchor: [0, -16],
  });
}

const userLocationIcon = L.divIcon({
  className: 'apna-price-marker',
  html: '<div class="apna-user-dot" aria-label="Your current location"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapViewportController({ center, zoom }) {
  const map = useMap();
  const lat = center?.[0];
  const lng = center?.[1];

  useEffect(() => {
    if (typeof lat === 'number' && typeof lng === 'number') {
      map.flyTo([lat, lng], zoom, { duration: 0.6 });
    }
  }, [map, lat, lng, zoom]);

  return null;
}

export default function RoomMap({
  rooms = [],
  selectedLocality = null,
  userLocation = null,
  focusedRoomId = null,
  heightClass = 'h-[460px]',
  showPrivacyCircle = true,
  singleRoomMode = false,
}) {
  const { language } = useLanguage();
  const [tileErrorCount, setTileErrorCount] = useState(0);

  const validRooms = useMemo(
    () =>
      rooms.filter(
        (r) =>
          r?.approxCoords &&
          typeof r.approxCoords.lat === 'number' &&
          typeof r.approxCoords.lng === 'number'
      ),
    [rooms]
  );

  const { center, zoom } = useMemo(() => {
    if (singleRoomMode && validRooms.length === 1) {
      return {
        center: [validRooms[0].approxCoords.lat, validRooms[0].approxCoords.lng],
        zoom: 15,
      };
    }
    if (selectedLocality?.coords) {
      return {
        center: [selectedLocality.coords.lat, selectedLocality.coords.lng],
        zoom: 14,
      };
    }
    if (userLocation) {
      return {
        center: [userLocation.lat, userLocation.lng],
        zoom: 13,
      };
    }
    return {
      center: [DEFAULT_CITY.center.lat, DEFAULT_CITY.center.lng],
      zoom: DEFAULT_CITY.defaultZoom,
    };
  }, [singleRoomMode, validRooms, selectedLocality, userLocation]);

  if (validRooms.length === 0 && !selectedLocality && !userLocation) {
    return (
      <div
        className={`flex ${heightClass} flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD6E2] bg-white p-8 text-center`}
      >
        <MapPin className="h-10 w-10 text-slate-400" />
        <h3 className="mt-3 text-base font-extrabold text-[#0B2A44]">
          {language === 'hi'
            ? 'मानचित्र पर कोई रूम कोऑर्डिनेट उपलब्ध नहीं'
            : 'No approximate room coordinates to display'}
        </h3>
        <p className="mt-1.5 max-w-sm text-xs text-slate-600">
          {language === 'hi'
            ? 'फ़िल्टर बदलकर देखें या पटना का दूसरा इलाका चुनें।'
            : 'Try clearing or loosening your filters to view Patna demo rooms on the map.'}
        </p>
      </div>
    );
  }

  return (
    <div className="apna-map-wrapper overflow-hidden rounded-2xl border border-[#DCE6EE] bg-white shadow-soft">
      {/* Privacy & Demo Map Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E9F0] bg-[#F5F8FA] px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B2A44]">
          <Info className="h-3.5 w-3.5 text-[#14A38B]" />
          {language === 'hi'
            ? 'OpenStreetMap · केवल अनुमानित क्षेत्र दिखाया गया है (सटीक पता सुरक्षित है)'
            : 'OpenStreetMap · Approximate neighborhood pins only (exact addresses hidden)'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
          <ShieldAlert className="h-3 w-3" />
          Demo Pins
        </span>
      </div>

      <div className={`relative ${heightClass} w-full isolate`}>
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom
          className="h-full w-full"
        >
          <MapViewportController center={center} zoom={zoom} />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror: () => setTileErrorCount((c) => c + 1),
            }}
          />

          {/* Selected Locality Area Highlight */}
          {selectedLocality?.coords && !singleRoomMode && (
            <Circle
              center={[selectedLocality.coords.lat, selectedLocality.coords.lng]}
              radius={650}
              pathOptions={{
                color: '#14A38B',
                fillColor: '#14A38B',
                fillOpacity: 0.1,
                weight: 2,
                dashArray: '6 6',
              }}
            />
          )}

          {/* Real Browser Geolocation User Dot (ONLY when permission granted) */}
          {userLocation && (
            <Marker
              position={[userLocation.lat, userLocation.lng]}
              icon={userLocationIcon}
            >
              <Popup>
                <div className="p-3 text-xs">
                  <p className="font-extrabold text-[#0B2A44]">Your Current Location</p>
                  <p className="mt-0.5 text-slate-600">
                    Provided by your browser GPS permission.
                  </p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Room Approximate Markers */}
          {validRooms.map((room) => {
            const position = [room.approxCoords.lat, room.approxCoords.lng];
            const isActive = room.id === focusedRoomId;
            const title = language === 'hi' ? room.titleHi : room.title;
            const distText =
              typeof room.distanceKm === 'number' ? formatDistance(room.distanceKm) : null;

            return (
              <Fragment key={room.id}>
                {showPrivacyCircle && (
                  <Circle
                    center={position}
                    radius={singleRoomMode ? 350 : 220}
                    pathOptions={{
                      color: '#0B2A44',
                      fillColor: '#14A38B',
                      fillOpacity: singleRoomMode ? 0.18 : 0.08,
                      weight: singleRoomMode ? 2 : 1,
                    }}
                  />
                )}
                <Marker position={position} icon={createPriceIcon(room.rent, isActive)}>
                  <Popup>
                    <div className="overflow-hidden bg-white">
                      <div className="relative h-28 w-full bg-slate-100">
                        <img
                          src={room.image}
                          alt={title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#0B2A44]">
                          DEMO
                        </span>
                        <span className="absolute bottom-2 left-2 rounded-md bg-[#0B2A44]/85 px-2 py-0.5 text-[10px] font-bold text-white">
                          {room.type}
                        </span>
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-extrabold text-[#0B2A44]">
                          ₹{room.rent.toLocaleString('en-IN')}
                          <span className="ml-1 text-[11px] font-normal text-slate-500">
                            / mo
                          </span>
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs font-bold text-[#0B2A44]">
                          {title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-600">
                          <MapPin className="h-3 w-3 text-[#14A38B]" />
                          {room.locality}, Patna
                        </p>
                        {distText && (
                          <p className="mt-0.5 text-[10px] font-semibold text-[#0E7A68]">
                            {distText} (approx.)
                          </p>
                        )}
                        <Link
                          to={`/room/${room.id}`}
                          className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#14A38B] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#108974]"
                        >
                          {language === 'hi' ? 'विवरण देखें' : 'View Details'}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              </Fragment>
            );
          })}
        </MapContainer>

        {/* Tile load fallback banner */}
        {tileErrorCount > 3 && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[400] flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/95 px-3.5 py-2 text-xs text-amber-900 shadow-soft">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              OpenStreetMap tiles could not be loaded (check network connection). Room pins remain listed in List View.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

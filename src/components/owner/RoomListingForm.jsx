import { useMemo, useState } from 'react';
import {
  FileText,
  IndianRupee,
  MapPin,
  Sparkles,
  Users,
  Images,
  Send,
  Save,
  Eye,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  PATNA_LOCALITIES,
  ROOM_TYPES,
  FURNISHING_OPTIONS,
  BATHROOM_OPTIONS,
  LISTING_STATUS,
  findLocalityByName,
} from '../../data/localities';
import { hasImportantPublicChanges } from '../../services/roomService';
import PhotoUploader from './PhotoUploader';
import ListingPreviewModal from './ListingPreviewModal';
import RoomMap from '../location/RoomMap';
import Button from '../common/Button';

const FACILITY_CHECKLIST = [
  'AC',
  'Wi-Fi',
  'Parking',
  'Food Available',
  'Water Supply',
  'Electricity',
  'Balcony',
];

const TENANT_PREF_OPTIONS = [
  'Students',
  'Working Professionals',
  'Families',
  'Male',
  'Female',
  'Any',
];

const STEPS = [
  { id: 0, label: 'Basic', icon: FileText },
  { id: 1, label: 'Rent', icon: IndianRupee },
  { id: 2, label: 'Location', icon: MapPin },
  { id: 3, label: 'Facilities', icon: Sparkles },
  { id: 4, label: 'Tenants', icon: Users },
  { id: 5, label: 'Photos', icon: Images },
  { id: 6, label: 'Submit', icon: Send },
];

function buildInitialDraft(editingListing) {
  if (editingListing) {
    return {
      title: editingListing.title || '',
      description: editingListing.description || '',
      roomType: editingListing.roomType || '',
      accommodationType: editingListing.accommodationType || 'Independent',
      monthlyRent: editingListing.monthlyRent ? String(editingListing.monthlyRent) : '',
      deposit: editingListing.deposit ? String(editingListing.deposit) : '',
      maintenanceCharges: editingListing.maintenanceCharges
        ? String(editingListing.maintenanceCharges)
        : '',
      availableFrom: editingListing.availableFrom || '',
      minimumStay: editingListing.minimumStay || '',
      city: 'Patna, Bihar',
      locality: editingListing.locality || '',
      streetArea: editingListing.streetArea || '',
      landmark: editingListing.landmark || '',
      coordinates: editingListing.coordinates || null,
      furnishing: editingListing.furnishing || 'Furnished',
      bathroom: editingListing.bathroom || 'Attached Bathroom',
      facilities: editingListing.facilities || [],
      otherFacilities: editingListing.otherFacilities || '',
      tenantPreferences: editingListing.tenantPreferences || ['Any'],
      images: editingListing.images || [],
      availability: editingListing.availability || 'Available Now',
    };
  }
  return {
    title: '',
    description: '',
    roomType: '',
    accommodationType: 'Independent',
    monthlyRent: '',
    deposit: '',
    maintenanceCharges: '',
    availableFrom: '',
    minimumStay: '',
    city: 'Patna, Bihar',
    locality: '',
    streetArea: '',
    landmark: '',
    coordinates: null,
    furnishing: 'Furnished',
    bathroom: 'Attached Bathroom',
    facilities: ['Water Supply', 'Electricity'],
    otherFacilities: '',
    tenantPreferences: ['Any'],
    images: [],
    availability: 'Available Now',
  };
}

export default function RoomListingForm({
  editingListing = null,
  onSave,
  onCancelEdit,
}) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => buildInitialDraft(editingListing));
  const [errors, setErrors] = useState({});
  const [previewOpen, setPreviewOpen] = useState(false);
  const [resultMessage, setResultMessage] = useState(null);

  const selectedLocalityObj = useMemo(
    () => findLocalityByName(form.locality),
    [form.locality]
  );

  const willTriggerReReview = useMemo(() => {
    if (!editingListing || editingListing.listingStatus !== LISTING_STATUS.APPROVED) {
      return false;
    }
    return hasImportantPublicChanges(editingListing, {
      ...form,
      monthlyRent: Number(form.monthlyRent) || 0,
      deposit: Number(form.deposit) || 0,
    });
  }, [editingListing, form]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleLocalitySelect = (localityName) => {
    const loc = findLocalityByName(localityName);
    setForm((prev) => ({
      ...prev,
      locality: localityName,
      coordinates: loc ? { ...loc.coords } : null,
    }));
    if (errors.locality) {
      setErrors((prev) => ({ ...prev, locality: '' }));
    }
  };

  const toggleFacility = (facility) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((item) => item !== facility)
        : [...prev.facilities, facility],
    }));
  };

  const toggleTenantPref = (pref) => {
    setForm((prev) => {
      if (pref === 'Any') return { ...prev, tenantPreferences: ['Any'] };
      const withoutAny = prev.tenantPreferences.filter((p) => p !== 'Any');
      const next = withoutAny.includes(pref)
        ? withoutAny.filter((p) => p !== pref)
        : [...withoutAny, pref];
      return { ...prev, tenantPreferences: next.length > 0 ? next : ['Any'] };
    });
  };

  const validateForSubmit = (intent) => {
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 5) {
      nextErrors.title = 'Enter a descriptive room title (at least 5 characters).';
    }
    if (intent === 'submit') {
      if (!form.description.trim() || form.description.trim().length < 15) {
        nextErrors.description = 'Add a clear description (at least 15 characters).';
      }
      if (!form.roomType) nextErrors.roomType = 'Select a room type.';
      if (!form.monthlyRent || Number(form.monthlyRent) < 500) {
        nextErrors.monthlyRent = 'Enter a valid monthly rent (₹500 or above).';
      }
      if (form.deposit === '' || Number(form.deposit) < 0) {
        nextErrors.deposit = 'Enter security deposit (use 0 if none).';
      }
      if (!form.locality) nextErrors.locality = 'Select a Patna locality.';
      if (!form.landmark.trim()) nextErrors.landmark = 'Add a nearby landmark.';
    }
    return nextErrors;
  };

  const handleAction = (intent) => {
    const validationErrors = validateForSubmit(intent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.title || validationErrors.description || validationErrors.roomType) {
        setStep(0);
      } else if (validationErrors.monthlyRent || validationErrors.deposit) {
        setStep(1);
      } else if (validationErrors.locality || validationErrors.landmark) {
        setStep(2);
      }
      return;
    }

    const payload = {
      ...form,
      monthlyRent: Number(form.monthlyRent) || 0,
      deposit: Number(form.deposit) || 0,
      maintenanceCharges: form.maintenanceCharges ? Number(form.maintenanceCharges) : 0,
      coordinates: form.coordinates || selectedLocalityObj?.coords || null,
    };

    const res = onSave(payload, intent, editingListing?.roomId || null);
    setResultMessage({
      intent,
      triggeredReReview: res?.triggeredReReview,
    });
  };

  const mapPreviewRooms = useMemo(() => {
    const coords = form.coordinates || selectedLocalityObj?.coords;
    if (!coords) return [];
    return [
      {
        id: 'preview-pin',
        title: form.title || 'Your Room Preview',
        titleHi: form.title || 'Your Room Preview',
        locality: form.locality || 'Patna',
        type: form.roomType || 'Room',
        rent: Number(form.monthlyRent) || 0,
        availability: form.availability,
        image: form.images[0]?.url || '',
        approxCoords: { lat: coords.lat, lng: coords.lng, isApproximate: true },
      },
    ];
  }, [form, selectedLocalityObj]);

  if (resultMessage) {
    return (
      <div className="rounded-2xl border border-[#14A38B]/30 bg-white p-8 text-center shadow-soft">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F6F3] text-[#14A38B]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-[#0B2A44]">
          {resultMessage.intent === 'draft'
            ? 'Saved as Draft (Local Demo)'
            : resultMessage.triggeredReReview
              ? 'Updated & Sent Back for Re-Review'
              : 'Submitted for Admin Approval (Demo)'}
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          {resultMessage.intent === 'draft'
            ? 'Your draft is stored in this browser preview. You can finish editing and submit it for review anytime.'
            : 'Status is now Pending. Owners cannot self-approve listings — a Super Admin must review and approve it once the backend is connected.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={() => onCancelEdit('listings')}>
            View My Listings
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setResultMessage(null);
              setForm(buildInitialDraft(null));
              setStep(0);
            }}
          >
            Add Another Room
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2A44]">
            {editingListing ? 'Edit Room Listing' : 'Add New Room'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Complete sections A–G. Saved drafts &amp; submissions run in local Step 03 demo mode.
          </p>
        </div>
        {editingListing && (
          <Button variant="secondary" size="sm" onClick={() => onCancelEdit('listings')}>
            Cancel Edit
          </Button>
        )}
      </div>

      {/* Rejection Reason Banner */}
      {editingListing?.listingStatus === LISTING_STATUS.REJECTED &&
        editingListing.adminRejectionReason && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="flex items-center gap-2 font-extrabold">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              Admin Rejection Reason
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              {editingListing.adminRejectionReason}
            </p>
            <p className="mt-1.5 text-[11px] font-semibold text-rose-700">
              Update the details below and click &ldquo;Submit for Admin Approval&rdquo; to resubmit.
            </p>
          </div>
        )}

      {/* Approved Re-Review Warning */}
      {willTriggerReReview && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
          <strong className="font-extrabold">Re-review required:</strong> Because you modified key public details on an Approved listing, submitting will move its status back to <strong>Pending</strong> for admin verification.
        </div>
      )}

      {/* Stepper */}
      <div className="overflow-x-auto rounded-2xl border border-[#DCE6EE] bg-white p-2 shadow-soft">
        <div className="flex min-w-max items-center gap-1">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0B2A44] text-white shadow-sm'
                    : completed
                      ? 'bg-[#E6F6F3] text-[#0E7A68]'
                      : 'text-slate-600 hover:bg-[#F5F8FA]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>
                  {String.fromCharCode(65 + s.id)}. {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <div className="rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-soft sm:p-8">
        {/* SECTION A: Basic Information */}
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-[#0B2A44]">
              Section A: Basic Information
            </h3>

            <div>
              <label htmlFor="r-title" className="label-field">
                Room Title *
              </label>
              <input
                id="r-title"
                type="text"
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g., Bright Furnished Single Room Near Boring Road Crossing"
                className="input-field"
              />
              {errors.title && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="r-desc" className="label-field">
                Room Description *
              </label>
              <textarea
                id="r-desc"
                rows={4}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Describe room size, ventilation, rules, water supply, and nearby amenities..."
                className="input-field"
              />
              {errors.description && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{errors.description}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="r-type" className="label-field">
                  Room Type *
                </label>
                <select
                  id="r-type"
                  value={form.roomType}
                  onChange={(e) => setField('roomType', e.target.value)}
                  className="input-field"
                >
                  <option value="">Select room type</option>
                  {ROOM_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                {errors.roomType && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.roomType}</p>
                )}
              </div>

              <div>
                <label htmlFor="r-accom" className="label-field">
                  Accommodation Type
                </label>
                <select
                  id="r-accom"
                  value={form.accommodationType}
                  onChange={(e) => setField('accommodationType', e.target.value)}
                  className="input-field"
                >
                  <option value="Independent">Independent</option>
                  <option value="Shared">Shared</option>
                  <option value="Owner Lives On-Site">Owner Lives On-Site</option>
                  <option value="PG / Hostel Style">PG / Hostel Style</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* SECTION B: Rental Details */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-[#0B2A44]">
              Section B: Rental Details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="r-rent" className="label-field">
                  Monthly Rent (₹) *
                </label>
                <input
                  id="r-rent"
                  type="number"
                  min="500"
                  value={form.monthlyRent}
                  onChange={(e) => setField('monthlyRent', e.target.value)}
                  placeholder="e.g., 6500"
                  className="input-field"
                />
                {errors.monthlyRent && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.monthlyRent}</p>
                )}
              </div>

              <div>
                <label htmlFor="r-deposit" className="label-field">
                  Security Deposit (₹) *
                </label>
                <input
                  id="r-deposit"
                  type="number"
                  min="0"
                  value={form.deposit}
                  onChange={(e) => setField('deposit', e.target.value)}
                  placeholder="e.g., 6500"
                  className="input-field"
                />
                {errors.deposit && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.deposit}</p>
                )}
              </div>

              <div>
                <label htmlFor="r-maint" className="label-field">
                  Maintenance Charges (Optional, ₹)
                </label>
                <input
                  id="r-maint"
                  type="number"
                  min="0"
                  value={form.maintenanceCharges}
                  onChange={(e) => setField('maintenanceCharges', e.target.value)}
                  placeholder="e.g., 500"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="r-avail-from" className="label-field">
                  Available From
                </label>
                <input
                  id="r-avail-from"
                  type="date"
                  value={form.availableFrom}
                  onChange={(e) => setField('availableFrom', e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="r-min-stay" className="label-field">
                  Minimum Stay (Optional)
                </label>
                <select
                  id="r-min-stay"
                  value={form.minimumStay}
                  onChange={(e) => setField('minimumStay', e.target.value)}
                  className="input-field"
                >
                  <option value="">Flexible</option>
                  <option value="1 month">1 month</option>
                  <option value="3 months">3 months</option>
                  <option value="6 months">6 months</option>
                  <option value="11 months">11 months</option>
                </select>
              </div>

              <div>
                <label htmlFor="r-avail-status" className="label-field">
                  Availability Status
                </label>
                <select
                  id="r-avail-status"
                  value={form.availability}
                  onChange={(e) => setField('availability', e.target.value)}
                  className="input-field"
                >
                  <option value="Available Now">Available Now</option>
                  <option value="Upcoming">Upcoming</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* SECTION C: Location */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-[#0B2A44]">
              Section C: Location
            </h3>

            <div className="flex items-start gap-2 rounded-xl bg-[#E6F6F3] px-3.5 py-2.5 text-xs text-[#0B2A44]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
              <span>
                Your exact <strong>Street / Area</strong> is stored privately for verification and is <strong>never published publicly</strong>. Only approximate locality area pins appear on the map.
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="r-city" className="label-field">
                  City
                </label>
                <input
                  id="r-city"
                  type="text"
                  value="Patna, Bihar"
                  readOnly
                  className="input-field bg-[#F5F8FA] font-semibold text-slate-600"
                />
              </div>

              <div>
                <label htmlFor="r-locality" className="label-field">
                  Patna Locality *
                </label>
                <select
                  id="r-locality"
                  value={form.locality}
                  onChange={(e) => handleLocalitySelect(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select locality</option>
                  {PATNA_LOCALITIES.map((loc) => (
                    <option key={loc.id} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
                {errors.locality && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.locality}</p>
                )}
              </div>

              <div>
                <label htmlFor="r-street" className="label-field">
                  Street / Area (Private — Not Published)
                </label>
                <input
                  id="r-street"
                  type="text"
                  value={form.streetArea}
                  onChange={(e) => setField('streetArea', e.target.value)}
                  placeholder="House/lane info kept private"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="r-landmark" className="label-field">
                  Nearby Landmark *
                </label>
                <input
                  id="r-landmark"
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setField('landmark', e.target.value)}
                  placeholder="e.g., Near Boring Road Crossing"
                  className="input-field"
                />
                {errors.landmark && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.landmark}</p>
                )}
              </div>
            </div>

            {mapPreviewRooms.length > 0 && (
              <div className="pt-2">
                <p className="mb-2 text-xs font-bold text-[#0B2A44]">
                  Approximate Public Map Area Preview ({form.locality})
                </p>
                <RoomMap
                  rooms={mapPreviewRooms}
                  singleRoomMode
                  heightClass="h-[240px]"
                />
              </div>
            )}
          </div>
        )}

        {/* SECTION D: Room Facilities */}
        {step === 3 && (
          <div className="space-y-5">
            <h3 className="text-lg font-extrabold text-[#0B2A44]">
              Section D: Room Facilities
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="r-furnish" className="label-field">
                  Furnishing Status
                </label>
                <select
                  id="r-furnish"
                  value={form.furnishing}
                  onChange={(e) => setField('furnishing', e.target.value)}
                  className="input-field"
                >
                  {FURNISHING_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="r-bath" className="label-field">
                  Bathroom Type
                </label>
                <select
                  id="r-bath"
                  value={form.bathroom}
                  onChange={(e) => setField('bathroom', e.target.value)}
                  className="input-field"
                >
                  {BATHROOM_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="label-field">Select Available Facilities</span>
              <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {FACILITY_CHECKLIST.map((facility) => {
                  const checked = form.facilities.includes(facility);
                  return (
                    <label
                      key={facility}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                        checked
                          ? 'border-[#14A38B] bg-[#E6F6F3] text-[#0E7A68]'
                          : 'border-[#DCE6EE] bg-white text-[#0B2A44] hover:bg-[#F5F8FA]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFacility(facility)}
                        className="h-3.5 w-3.5 rounded text-[#14A38B] focus:ring-[#14A38B]"
                      />
                      <span>{facility}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="r-other-fac" className="label-field">
                Other Facilities (Optional)
              </label>
              <input
                id="r-other-fac"
                type="text"
                value={form.otherFacilities}
                onChange={(e) => setField('otherFacilities', e.target.value)}
                placeholder="e.g., Inverter backup, RO drinking water, geyser..."
                className="input-field"
              />
            </div>
          </div>
        )}

        {/* SECTION E: Tenant Preferences */}
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-[#0B2A44]">
              Section E: Tenant Preferences
            </h3>
            <p className="text-sm text-slate-600">
              Select all suitable tenant preferences for this room.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {TENANT_PREF_OPTIONS.map((pref) => {
                const active = form.tenantPreferences.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => toggleTenantPref(pref)}
                    className={`rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${
                      active
                        ? 'border-[#14A38B] bg-[#E6F6F3] text-[#0E7A68]'
                        : 'border-[#DCE6EE] bg-white text-[#0B2A44] hover:border-[#0B2A44]'
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION F: Room Photos */}
        {step === 5 && (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-[#0B2A44]">
              Section F: Room Photos
            </h3>
            <p className="text-sm text-slate-600">
              Upload multiple daylight photos, remove unwanted shots, or reorder them. The first photo appears as the cover image.
            </p>
            <PhotoUploader
              images={form.images}
              onChange={(nextImages) => setField('images', nextImages)}
            />
          </div>
        )}

        {/* SECTION G: Final Submission */}
        {step === 6 && (
          <div className="space-y-5">
            <h3 className="text-lg font-extrabold text-[#0B2A44]">
              Section G: Final Submission
            </h3>

            <div className="grid gap-3 rounded-2xl bg-[#F5F8FA] p-5 text-sm sm:grid-cols-2">
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Title</span>
                <p className="font-bold text-[#0B2A44]">{form.title || 'Not set'}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Type / Locality</span>
                <p className="font-bold text-[#0B2A44]">
                  {form.roomType || '—'} · {form.locality || '—'}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Rent / Deposit</span>
                <p className="font-bold text-[#0B2A44]">
                  ₹{Number(form.monthlyRent || 0).toLocaleString('en-IN')} / Deposit ₹
                  {Number(form.deposit || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Photos Attached</span>
                <p className="font-bold text-[#0B2A44]">{form.images.length} photo(s)</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Tenant Preferences</span>
                <p className="font-bold text-[#0B2A44]">
                  {form.tenantPreferences.join(', ')}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Next Status</span>
                <p className="font-bold text-amber-700">
                  Pending (Admin review required — owners cannot self-approve)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setPreviewOpen(true)}>
                <Eye className="h-4 w-4" />
                Preview Room Listing
              </Button>
              <Button variant="navy" onClick={() => handleAction('draft')}>
                <Save className="h-4 w-4" />
                Save as Draft
              </Button>
              <Button variant="primary" onClick={() => handleAction('submit')}>
                <Send className="h-4 w-4" />
                Submit for Admin Approval
              </Button>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-[#EDF2F7] pt-5">
          <Button
            variant="secondary"
            size="sm"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-xs font-bold text-slate-500">
            Step {step + 1} of {STEPS.length}
          </span>
          {step < STEPS.length - 1 ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => setPreviewOpen(true)}>
              <Eye className="h-4 w-4" />
              Preview
            </Button>
          )}
        </div>
      </div>

      <ListingPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        listing={{
          ...form,
          listingStatus: editingListing?.listingStatus || LISTING_STATUS.DRAFT,
        }}
      />
    </div>
  );
}

import { useState } from 'react';
import { CheckCircle2, ShieldCheck, Home, Info, LayoutDashboard } from 'lucide-react';
import { PATNA_LOCALITIES, ROOM_TYPES } from '../data/localities';
import DemoNoticeBanner from '../components/common/DemoNoticeBanner';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

const AMENITY_OPTIONS = [
  'Study Desk',
  'Wardrobe',
  'Balcony',
  'Attached Bathroom',
  'Kitchen / Kitchenette',
  'Water Supply',
  'Power Backup',
  'Parking Space',
];

const INITIAL_FORM = {
  title: '',
  locality: '',
  roomType: '',
  rent: '',
  deposit: '',
  furnishing: 'Furnished',
  preferredTenant: 'Students & Working Professionals',
  landmark: '',
  description: '',
  ownerName: '',
  ownerPhone: '',
  amenities: [],
};

export default function RentYourRoomPage() {
  const { language } = useLanguage();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submittedData, setSubmittedData] = useState(null);

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Please enter a short room title.';
    if (!form.locality) nextErrors.locality = 'Please select a Patna locality.';
    if (!form.roomType) nextErrors.roomType = 'Please choose a room type.';
    if (!form.rent || Number(form.rent) < 500) nextErrors.rent = 'Please enter a valid monthly rent (₹500+).';
    if (!form.ownerName.trim()) nextErrors.ownerName = 'Please enter your name.';
    if (!/^[6-9]\d{9}$/.test(form.ownerPhone.trim())) {
      nextErrors.ownerPhone = 'Enter a valid 10-digit Indian mobile number.';
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmittedData({ ...form });
  };

  return (
    <div className="py-10 lg:py-14">
      <div className="container-app max-w-4xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F3] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0E7A68]">
            <Home className="h-3.5 w-3.5" />
            {language === 'hi' ? 'मकान मालिकों के लिए' : 'For Patna Room Owners'}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-[#0B2A44] sm:text-4xl">
            {language === 'hi' ? 'अपना कमरा किराये पर दें' : 'Rent Your Room'}
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            {language === 'hi'
              ? 'पटना में कमरा किराये पर देने के लिए यह प्रीव्यू लिस्टिंग फ़ॉर्म भरें। लाइव डेटाबेस और एडमिन अप्रूवल आगामी चरण में जुड़ेंगे।'
              : 'Preview the owner listing workflow for Patna rentals. Live database saving, photo uploads, and admin approval queues will be connected in Step 02.'}
          </p>
        </div>

        <DemoNoticeBanner
          compact
          badge="STEP 03 READY"
          message={
            language === 'hi'
              ? 'पूरे डैशबोर्ड, मल्टी-स्टेप फ़ॉर्म, फोटो अपलोड और लिस्टिंग स्टेटस मैनेजमेंट के लिए Owner Dashboard खोलें।'
              : 'Use the full Owner Dashboard for multi-section room creation, photo upload/reordering, Draft/Pending/Rejected/Approved management, and enquiries.'
          }
          className="mt-6"
        />

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button to="/owner/dashboard/add-room" variant="primary" size="lg">
            <LayoutDashboard className="h-5 w-5" />
            Open Full Add Room Form
          </Button>
          <Button to="/owner/dashboard" variant="navy" size="lg">
            Open Owner Dashboard
          </Button>
        </div>

        {submittedData ? (
          <div className="mt-8 rounded-2xl border border-[#14A38B]/30 bg-white p-7 shadow-card sm:p-9">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E6F6F3] text-[#14A38B]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#0B2A44]">
                  {language === 'hi'
                    ? 'लिस्टिंग ड्राफ्ट प्रीव्यू तैयार है'
                    : 'Listing Draft Preview Ready'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {language === 'hi'
                    ? 'ध्यान दें: Step 01 में बैकएंड कनेक्ट न होने के कारण यह जानकारी लाइव प्रकाशित या सेव नहीं हुई है।'
                    : 'Note: Because no backend is connected in Step 01, this listing was NOT published or saved to a server.'}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 rounded-2xl bg-[#F5F8FA] p-5 text-sm sm:grid-cols-2">
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Title</span>
                <p className="font-bold text-[#0B2A44]">{submittedData.title}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Locality</span>
                <p className="font-bold text-[#0B2A44]">{submittedData.locality}, Patna</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Room Type</span>
                <p className="font-bold text-[#0B2A44]">{submittedData.roomType}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Monthly Rent</span>
                <p className="font-bold text-[#0B2A44]">
                  ₹{Number(submittedData.rent).toLocaleString('en-IN')} / month
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Furnishing</span>
                <p className="font-bold text-[#0B2A44]">{submittedData.furnishing}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">Owner Name</span>
                <p className="font-bold text-[#0B2A44]">{submittedData.ownerName}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => {
                  setSubmittedData(null);
                  setForm(INITIAL_FORM);
                }}
              >
                {language === 'hi' ? 'नया ड्राफ्ट बनाएँ' : 'Create Another Draft'}
              </Button>
              <Button to="/find-room" variant="secondary">
                {language === 'hi' ? 'डेमो कमरे देखें' : 'Browse Demo Rooms'}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-2xl border border-[#E2E9F0] bg-white p-6 shadow-soft sm:p-8" noValidate>
            {/* Room Basics */}
            <div>
              <h2 className="text-lg font-extrabold text-[#0B2A44]">
                {language === 'hi' ? '1. कमरे की जानकारी' : '1. Room Details'}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="title" className="label-field">
                    {language === 'hi' ? 'लिस्टिंग शीर्षक *' : 'Listing Title *'}
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g., Clean Single Room Near Boring Road Crossing"
                    className="input-field"
                  />
                  {errors.title && <p className="mt-1 text-xs font-medium text-red-600">{errors.title}</p>}
                </div>

                <div>
                  <label htmlFor="locality" className="label-field">
                    {language === 'hi' ? 'पटना का इलाका *' : 'Patna Locality *'}
                  </label>
                  <select
                    id="locality"
                    name="locality"
                    value={form.locality}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="">Select locality</option>
                    {PATNA_LOCALITIES.map((loc) => (
                      <option key={loc.id} value={loc.name}>
                        {language === 'hi' ? `${loc.nameHi} (${loc.name})` : loc.name}
                      </option>
                    ))}
                  </select>
                  {errors.locality && <p className="mt-1 text-xs font-medium text-red-600">{errors.locality}</p>}
                </div>

                <div>
                  <label htmlFor="roomType" className="label-field">
                    {language === 'hi' ? 'कमरे का प्रकार *' : 'Room Type *'}
                  </label>
                  <select
                    id="roomType"
                    name="roomType"
                    value={form.roomType}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="">Select room type</option>
                    {ROOM_TYPES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {language === 'hi' ? item.labelHi : item.label}
                      </option>
                    ))}
                  </select>
                  {errors.roomType && <p className="mt-1 text-xs font-medium text-red-600">{errors.roomType}</p>}
                </div>

                <div>
                  <label htmlFor="rent" className="label-field">
                    {language === 'hi' ? 'मासिक किराया (₹) *' : 'Monthly Rent (₹) *'}
                  </label>
                  <input
                    id="rent"
                    name="rent"
                    type="number"
                    min="500"
                    value={form.rent}
                    onChange={handleChange}
                    placeholder="e.g., 6500"
                    className="input-field"
                  />
                  {errors.rent && <p className="mt-1 text-xs font-medium text-red-600">{errors.rent}</p>}
                </div>

                <div>
                  <label htmlFor="deposit" className="label-field">
                    {language === 'hi' ? 'सिक्योरिटी डिपॉज़िट (₹)' : 'Security Deposit (₹)'}
                  </label>
                  <input
                    id="deposit"
                    name="deposit"
                    type="number"
                    min="0"
                    value={form.deposit}
                    onChange={handleChange}
                    placeholder="e.g., 6500"
                    className="input-field"
                  />
                </div>

                <div>
                  <label htmlFor="furnishing" className="label-field">
                    {language === 'hi' ? 'फर्निशिंग' : 'Furnishing Status'}
                  </label>
                  <select
                    id="furnishing"
                    name="furnishing"
                    value={form.furnishing}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="Furnished">Furnished</option>
                    <option value="Semi-Furnished">Semi-Furnished</option>
                    <option value="Unfurnished">Unfurnished</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="preferredTenant" className="label-field">
                    {language === 'hi' ? 'पसंदीदा किरायेदार' : 'Preferred Tenant'}
                  </label>
                  <select
                    id="preferredTenant"
                    name="preferredTenant"
                    value={form.preferredTenant}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="Students & Working Professionals">Students & Working Professionals</option>
                    <option value="Students Only">Students Only</option>
                    <option value="Working Professionals">Working Professionals</option>
                    <option value="Families">Families</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="landmark" className="label-field">
                    {language === 'hi' ? 'नज़दीकी लैंडमार्क (वैकल्पिक)' : 'Nearby Landmark (Optional)'}
                  </label>
                  <input
                    id="landmark"
                    name="landmark"
                    type="text"
                    value={form.landmark}
                    onChange={handleChange}
                    placeholder="e.g., Near Main Road Market"
                    className="input-field"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="description" className="label-field">
                    {language === 'hi' ? 'विवरण' : 'Room Description'}
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Share water supply, entry timing, ventilation, or house rules..."
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div className="border-t border-[#EDF2F7] pt-6">
              <h2 className="text-lg font-extrabold text-[#0B2A44]">
                {language === 'hi' ? '2. उपलब्ध सुविधाएँ' : '2. Amenities'}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {AMENITY_OPTIONS.map((amenity) => {
                  const selected = form.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        selected
                          ? 'border-[#14A38B] bg-[#E6F6F3] text-[#0E7A68]'
                          : 'border-[#D4DFE8] bg-white text-[#0B2A44] hover:border-[#0B2A44]'
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Owner Info */}
            <div className="border-t border-[#EDF2F7] pt-6">
              <h2 className="text-lg font-extrabold text-[#0B2A44]">
                {language === 'hi' ? '3. मालिक का विवरण' : '3. Owner Contact Info'}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ownerName" className="label-field">
                    {language === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
                  </label>
                  <input
                    id="ownerName"
                    name="ownerName"
                    type="text"
                    value={form.ownerName}
                    onChange={handleChange}
                    placeholder="Enter owner name"
                    className="input-field"
                  />
                  {errors.ownerName && <p className="mt-1 text-xs font-medium text-red-600">{errors.ownerName}</p>}
                </div>

                <div>
                  <label htmlFor="ownerPhone" className="label-field">
                    {language === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                  </label>
                  <input
                    id="ownerPhone"
                    name="ownerPhone"
                    type="tel"
                    maxLength={10}
                    value={form.ownerPhone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className="input-field"
                  />
                  {errors.ownerPhone && <p className="mt-1 text-xs font-medium text-red-600">{errors.ownerPhone}</p>}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F8FA] p-4 text-xs leading-relaxed text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
              <span>
                {language === 'hi'
                  ? 'लाइव लॉन्च होने पर हर सबमिट की गई लिस्टिंग APNA DERA एडमिन रिव्यू से गुज़रेगी। फोटो अपलोड व OTP सत्यापन Step 02 में आएंगे।'
                  : 'Once backend launches, all submitted listings go through an Admin Review Queue before appearing publicly. Photo upload & OTP verification are not active in Step 01.'}
              </span>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Info className="h-3.5 w-3.5 text-[#14A38B]" />
                No data leaves your browser in Step 01.
              </span>
              <Button type="submit" variant="primary" size="lg">
                {language === 'hi' ? 'लिस्टिंग प्रीव्यू देखें' : 'Preview Listing Draft'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

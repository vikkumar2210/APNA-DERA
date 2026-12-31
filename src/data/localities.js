/**
 * APNA DERA — Locality & Filter Configuration
 * Default city: Patna, Bihar
 *
 * SECURITY NOTE:
 * Coordinates below are approximate neighborhood/locality centers for public
 * room discovery ONLY. Never store or expose private residential addresses.
 */

export const DEFAULT_CITY = {
  id: 'patna',
  name: 'Patna',
  state: 'Bihar',
  label: 'Patna, Bihar',
  center: { lat: 25.6093, lng: 85.1235 },
  defaultZoom: 12,
};

export const SUPPORTED_CITIES = [
  { value: 'Patna, Bihar', label: 'Patna, Bihar', labelHi: 'पटना, बिहार' },
];

export const PATNA_LOCALITIES = [
  {
    id: 'kankarbagh',
    name: 'Kankarbagh',
    nameHi: 'कंकड़बाग',
    city: 'Patna, Bihar',
    coords: { lat: 25.5960, lng: 85.1585 },
    tag: 'Families & Students',
    tagHi: 'परिवार और छात्र',
    landmark: 'Main Road & Colony Parks Area',
    landmarkHi: 'मेन रोड और कॉलोनी पार्क क्षेत्र',
    description: 'One of Patna’s largest planned colonies with affordable single rooms and flats.',
    descriptionHi: 'पटना की प्रमुख कॉलोनियों में से एक, जहाँ किफायती सिंगल रूम व फ्लैट उपलब्ध हैं।',
  },
  {
    id: 'boring-road',
    name: 'Boring Road',
    nameHi: 'बोरिंग रोड',
    city: 'Patna, Bihar',
    coords: { lat: 25.6164, lng: 85.1157 },
    tag: 'Students & Professionals',
    tagHi: 'छात्र और प्रोफेशनल्स',
    landmark: 'Boring Road Crossing Area',
    landmarkHi: 'बोरिंग रोड चौराहा क्षेत्र',
    description: 'Central residential & coaching hub with cafes, markets, and easy transit.',
    descriptionHi: 'प्रमुख आवासीय और कोचिंग क्षेत्र, बाज़ार व आवागमन की अच्छी सुविधा।',
  },
  {
    id: 'rajendra-nagar',
    name: 'Rajendra Nagar',
    nameHi: 'राजेंद्र नगर',
    city: 'Patna, Bihar',
    coords: { lat: 25.6020, lng: 85.1665 },
    tag: 'Students & PG',
    tagHi: 'छात्र और पीजी',
    landmark: 'Terminal & Coaching Zone',
    landmarkHi: 'टर्मिनल और कोचिंग क्षेत्र',
    description: 'Peaceful locality favored by university students and exam aspirants.',
    descriptionHi: 'छात्रों और प्रतियोगी परीक्षा की तैयारी करने वालों के लिए शांत इलाका।',
  },
  {
    id: 'bailey-road',
    name: 'Bailey Road',
    nameHi: 'बेली रोड',
    city: 'Patna, Bihar',
    coords: { lat: 25.6096, lng: 85.0868 },
    tag: 'Working Professionals',
    tagHi: 'कामकाजी लोग',
    landmark: 'Nehru Path Corridor',
    landmarkHi: 'नेहरू पथ कॉरिडोर',
    description: 'Well-connected arterial stretch ideal for office commuters and families.',
    descriptionHi: 'ऑफिस जाने वालों और परिवारों के लिए बेहतरीन कनेक्टिविटी वाला इलाका।',
  },
  {
    id: 'danapur',
    name: 'Danapur',
    nameHi: 'दानापुर',
    city: 'Patna, Bihar',
    coords: { lat: 25.6290, lng: 85.0430 },
    tag: 'Budget Friendly',
    tagHi: 'बजट के अनुकूल',
    landmark: 'Danapur Main & Cantt Area',
    landmarkHi: 'दानापुर मेन व कैंट क्षेत्र',
    description: 'Growing residential zone with spacious rooms and economical monthly rents.',
    descriptionHi: 'तेज़ी से विकसित होता आवासीय क्षेत्र, कम किराये में बड़े कमरे।',
  },
  {
    id: 'patliputra',
    name: 'Patliputra',
    nameHi: 'पाटलिपुत्र',
    city: 'Patna, Bihar',
    coords: { lat: 25.6294, lng: 85.1127 },
    tag: 'Quiet Residential',
    tagHi: 'शांत आवासीय क्षेत्र',
    landmark: 'Patliputra Colony Area',
    landmarkHi: 'पाटलिपुत्र कॉलोनी क्षेत्र',
    description: 'Tree-lined neighborhood known for independent rooms and modern flats.',
    descriptionHi: 'इंडिपेंडेंट रूम और आधुनिक फ्लैट के लिए जाना जाने वाला शांत क्षेत्र।',
  },
  {
    id: 'ashiana-nagar',
    name: 'Ashiana Nagar',
    nameHi: 'आशियाना नगर',
    city: 'Patna, Bihar',
    coords: { lat: 25.6197, lng: 85.0778 },
    tag: 'Families & Quiet Stays',
    tagHi: 'परिवार व शांत आवास',
    landmark: 'Ashiana-Digha Road Area',
    landmarkHi: 'आशियाना-दीघा रोड क्षेत्र',
    description: 'Organized residential neighborhood close to Bailey Road and Digha.',
    descriptionHi: 'बेली रोड और दीघा के पास व्यवस्थित आवासीय इलाका।',
  },
  {
    id: 'saguna-more',
    name: 'Saguna More',
    nameHi: 'सगुना मोड़',
    city: 'Patna, Bihar',
    coords: { lat: 25.6145, lng: 85.0468 },
    tag: 'Transit Hub',
    tagHi: 'प्रमुख जंक्शन',
    landmark: 'Saguna More Junction',
    landmarkHi: 'सगुना मोड़ चौराहा क्षेत्र',
    description: 'Fast-growing western Patna node connecting Danapur, Khagaul, and Bailey Road.',
    descriptionHi: 'दानापुर, खगौल और बेली रोड को जोड़ने वाला तेज़ी से बढ़ता क्षेत्र।',
  },
  {
    id: 'phulwari-sharif',
    name: 'Phulwari Sharif',
    nameHi: 'फुलवारी शरीफ',
    city: 'Patna, Bihar',
    coords: { lat: 25.5736, lng: 85.0771 },
    tag: 'Economical Rooms',
    tagHi: 'किफायती कमरे',
    landmark: 'AIIMS Road / Main Bazar Area',
    landmarkHi: 'एम्स रोड व मेन बाज़ार क्षेत्र',
    description: 'Affordable residential options well suited for students, hospital staff, and families.',
    descriptionHi: 'छात्रों, हॉस्पिटल स्टाफ और परिवारों के लिए किफायती आवासीय क्षेत्र।',
  },
  {
    id: 'kadamkuan',
    name: 'Kadamkuan',
    nameHi: 'कदमकुआं',
    city: 'Patna, Bihar',
    coords: { lat: 25.6104, lng: 85.1497 },
    tag: 'Old City & Students',
    tagHi: 'छात्र व मुख्य शहर',
    landmark: 'Near Nala Road & Congress Maidan',
    landmarkHi: 'नाला रोड व कांग्रेस मैदान क्षेत्र',
    description: 'Classic central locality popular with students and long-term Patna residents.',
    descriptionHi: 'छात्रों और स्थायी निवासियों के बीच लोकप्रिय केंद्रीय इलाका।',
  },
  {
    id: 'gandhi-maidan',
    name: 'Gandhi Maidan',
    nameHi: 'गांधी मैदान',
    city: 'Patna, Bihar',
    coords: { lat: 25.6181, lng: 85.1445 },
    tag: 'Central Patna',
    tagHi: 'सेंट्रल पटना',
    landmark: 'Near Gandhi Maidan Perimeter',
    landmarkHi: 'गांधी मैदान के आसपास',
    description: 'Heart of Patna with immediate connectivity to offices, libraries, and transit.',
    descriptionHi: 'ऑफिस, लाइब्रेरी और सार्वजनिक परिवहन के करीब पटना का मुख्य केंद्र।',
  },
  {
    id: 'exhibition-road',
    name: 'Exhibition Road',
    nameHi: 'एग्जीबिशन रोड',
    city: 'Patna, Bihar',
    coords: { lat: 25.6107, lng: 85.1419 },
    tag: 'Commuters & Offices',
    tagHi: 'ऑफिस व कम्यूटर्स',
    landmark: 'Near Patna Junction & Flyover',
    landmarkHi: 'पटना जंक्शन और फ्लाईओवर क्षेत्र',
    description: 'Commercial and residential hub ideal for daily commuters and working professionals.',
    descriptionHi: 'दैनिक यात्रियों और कामकाजी लोगों के लिए सुविधाजनक सेंट्रल क्षेत्र।',
  },
];

export const ROOM_TYPES = [
  { value: 'Single Room', label: 'Single Room', labelHi: 'सिंगल रूम' },
  { value: 'Shared Room', label: 'Shared Room', labelHi: 'शेयर्ड रूम' },
  { value: 'PG', label: 'PG', labelHi: 'पीजी' },
  { value: '1 BHK', label: '1 BHK', labelHi: '1 BHK' },
  { value: '2 BHK', label: '2 BHK', labelHi: '2 BHK' },
];

export const FURNISHING_OPTIONS = [
  { value: 'Furnished', label: 'Furnished', labelHi: 'फर्निश्ड' },
  { value: 'Semi-furnished', label: 'Semi-furnished', labelHi: 'सेमी-फर्निश्ड' },
  { value: 'Unfurnished', label: 'Unfurnished', labelHi: 'अनफर्निश्ड' },
];

export const BATHROOM_OPTIONS = [
  { value: 'Attached Bathroom', label: 'Attached Bathroom', labelHi: 'अटैच्ड बाथरूम' },
  { value: 'Common Bathroom', label: 'Common Bathroom', labelHi: 'कॉमन बाथरूम' },
];

export const FACILITY_OPTIONS = [
  { value: 'Food Available', label: 'Food Available', labelHi: 'खाने की सुविधा' },
  { value: 'Parking', label: 'Parking', labelHi: 'पार्किंग' },
  { value: 'Wi-Fi', label: 'Wi-Fi', labelHi: 'वाई-फाई' },
  { value: 'AC', label: 'AC', labelHi: 'एसी' },
];

export const GENDER_PREFERENCES = [
  { value: 'Any', label: 'Any', labelHi: 'कोई भी' },
  { value: 'Male', label: 'Male', labelHi: 'केवल पुरुष' },
  { value: 'Female', label: 'Female', labelHi: 'केवल महिला' },
  { value: 'Family', label: 'Family', labelHi: 'परिवार' },
];

export const AVAILABILITY_OPTIONS = [
  { value: 'Available Now', label: 'Available Now', labelHi: 'अभी उपलब्ध' },
  { value: 'Upcoming', label: 'Upcoming', labelHi: 'जल्द उपलब्ध' },
];

export const BUDGET_RANGES = [
  { value: '', label: 'Any Budget', labelHi: 'कोई भी बजट' },
  { value: '0-5000', label: 'Under ₹5,000', labelHi: '₹5,000 से कम' },
  { value: '5000-8000', label: '₹5,000 – ₹8,000', labelHi: '₹5,000 – ₹8,000' },
  { value: '8000-12000', label: '₹8,000 – ₹12,000', labelHi: '₹8,000 – ₹12,000' },
  { value: '12000-99999', label: 'Above ₹12,000', labelHi: '₹12,000 से ऊपर' },
];

export const LISTING_STATUS = {
  DRAFT: 'Draft',
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  RENTED: 'Rented',
  DEACTIVATED: 'Deactivated',
};

export function findLocalityByName(name) {
  if (!name) return null;
  const normalized = name.trim().toLowerCase();
  return (
    PATNA_LOCALITIES.find(
      (loc) =>
        loc.name.toLowerCase() === normalized ||
        loc.id === normalized ||
        loc.nameHi === name.trim()
    ) || null
  );
}

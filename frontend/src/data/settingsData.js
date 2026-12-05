export const DEMO_PASSWORD = 'textile123';

export const CONFIRM_WORD = 'DEACTIVATE';

export const PROFILE_DEFAULTS = {
  'U-001': {
    businessName: 'Lahore Textiles',
    contactName: 'Khawaja Salman Ahmed',
    phone: '+92 300 1234567',
    city: 'Lahore',
    address: 'Plot 18, Kot Lakhpat Industrial Area',
    about: 'Factory producing combed cotton and lawn. We list leftover rolls and cut lengths from export runs.',
  },
  'U-002': {
    businessName: 'Karachi Fabrics',
    contactName: 'Imran Siddiqui',
    phone: '+92 321 4455667',
    city: 'Karachi',
    address: 'Shop 14, Bolton Market, Old City Area',
    about: '',
  },
  'U-003': {
    businessName: 'TextileLink Platform Team',
    contactName: 'Ayesha Malik',
    phone: '+92 333 5550142',
    city: 'Islamabad',
    address: 'Office 6, Blue Area, Islamabad',
    about: '',
  },
  'U-004': {
  businessName: 'Faisalabad Fabrics Wholesale',
  contactName: 'Rizwan Haider',
  phone: '+92 300 7654321',
  city: 'Faisalabad',
  address: 'Shop 21, Jinnah Colony Cloth Market, Faisalabad',
  about: 'Wholesaler buying surplus from factories and supplying shops across Punjab.',
},
};

export const ACCOUNT_FACTS = {
  'U-001': { memberSince: '2021', ntn: '4419027-3' },
  'U-002': { memberSince: '2023', ntn: null },
  'U-003': { memberSince: '2020', ntn: null },
  'U-004': { memberSince: '2022', ntn: '5503817-2' },
};

export const CHANNELS = [
  { key: 'email', label: 'Email' },
  { key: 'app', label: 'In-app' },
  { key: 'sms', label: 'SMS' },
];

export const DIGEST_OPTIONS = ['Instant', 'Daily digest at 6 PM', 'Weekly digest on Monday'];

export const NOTIFICATION_EVENTS = {
  seller: [
    { id: 'orders', label: 'Orders and delivery status', hint: 'When a buyer places, cancels or confirms receipt of an order.' },
    { id: 'offers', label: 'Price offers', hint: 'When a buyer sends an offer or accepts a counter-offer.' },
    { id: 'messages', label: 'Messages', hint: 'When a buyer writes to you in chat.' },
    { id: 'reviews', label: 'Reviews', hint: 'When a buyer rates a completed order.' },
    { id: 'stock', label: 'Low stock alerts', hint: 'When a listing falls below 100 meters.' },
    { id: 'announcements', label: 'Platform announcements', hint: 'Product updates and policy changes.' },
  ],
  admin: [
    { id: 'applications', label: 'New seller applications', hint: 'When a factory or wholesaler submits documents.' },
    { id: 'documents', label: 'Replacement documents', hint: 'When an applicant uploads new NTN or CNIC files.' },
    { id: 'disputes', label: 'Delivery issues', hint: 'When a buyer reports a delayed or missing order.' },
    { id: 'summary', label: 'Weekly platform summary', hint: 'Trade volume, sign-ups and verification stats.' },
    { id: 'announcements', label: 'Platform announcements', hint: 'Product updates and policy changes.' },
  ],
};

export const INITIAL_SESSIONS = [
  { id: 's1', device: 'Chrome on Windows', location: 'Lahore, Pakistan', lastActive: 'Active now', kind: 'desktop', current: true },
  { id: 's2', device: 'Safari on iPhone', location: 'Lahore, Pakistan', lastActive: '2 hours ago', kind: 'mobile', current: false },
  { id: 's3', device: 'Chrome on Android', location: 'Faisalabad, Pakistan', lastActive: '3 days ago', kind: 'mobile', current: false },
];
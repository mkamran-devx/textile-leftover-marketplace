export const FABRIC_TYPES = ['Cotton', 'Linen', 'Silk', 'Denim', 'Khaddar', 'Lawn', 'Chiffon', 'Cambric', 'Polyester'];

export const FORMATS = ['Full rolls', 'Cut lengths', 'Cutting-room off-cuts', 'Bulk bundles', 'Remnants'];

export const SURPLUS_REASONS = [
  'Cancelled export order',
  'Production overrun',
  'Cutting-room surplus',
  'Shade or batch variation',
  'Discontinued design',
  'Other',
];

export const CITIES = ['Lahore', 'Karachi', 'Faisalabad', 'Multan', 'Sialkot', 'Gujranwala', 'Islamabad', 'Peshawar'];

export const GRADE_OPTIONS = [
  { value: 'A', title: 'Grade A', text: 'First quality with no visible defects.' },
  { value: 'B', title: 'Grade B', text: 'Minor defects such as slubs or shade variation.' },
];

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const LIMITS = {
  title: { min: 8, max: 80 },
  description: { min: 40, max: 600 },
  maxImages: 6,
  maxImageMB: 5,
};

export const INITIAL_VALUES = {
  title: '',
  fabricType: '',
  grade: '',
  format: '',
  surplusReason: '',
  composition: '',
  width: '',
  weight: '',
  color: '',
  qty: '',
  minOrder: '',
  price: '',
  allowNegotiation: true,
  floorPrice: '',
  city: '',
  description: '',
};

export const SECTION_FIELDS = [
  { key: 'basics', label: 'Fabric details', fields: ['title', 'fabricType', 'format', 'grade', 'surplusReason'] },
  { key: 'photos', label: 'Photos', fields: ['images'] },
  { key: 'specs', label: 'Specifications', fields: ['composition', 'width', 'weight', 'color'] },
  { key: 'pricing', label: 'Stock and pricing', fields: ['qty', 'minOrder', 'price', 'floorPrice', 'city'] },
  { key: 'description', label: 'Description', fields: ['description'] },
];
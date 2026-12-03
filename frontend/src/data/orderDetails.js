export const COURIERS = ['TCS', 'Leopards Courier', 'M&P Courier', 'Trax', 'Seller transport'];

export const orderDetails = {
  'ORD-1042': {
    seller: 'Lahore Textiles',
    contact: { name: 'Imran Siddiqui', phone: '+92 321 4455667', email: 'shop@textilelink.pk' },
    delivery: { address: 'Shop 14, Bolton Market, Old City Area', city: 'Karachi', postcode: '74000' },
    payment: 'Bank transfer within 3 days of delivery',
    shipment: { courier: null, trackingNo: null, eta: null },
    review: null,
    cancelReason: '',
    events: [{ status: 'PENDING', time: '2026-11-29T10:15:00', note: 'Order placed by Karachi Fabrics for 500 meters.' }],
  },
  'ORD-1041': {
    seller: 'Lahore Textiles',
    contact: { name: 'Tariq Mehmood', phone: '+92 300 7788990', email: 'orders@multantraders.pk' },
    delivery: { address: 'Shop 9, Hussain Agahi Market', city: 'Multan', postcode: '60000' },
    payment: '50% advance, balance on delivery',
    shipment: { courier: 'TCS', trackingNo: 'TCS-88210456', eta: '2026-12-03' },
    review: null,
    cancelReason: '',
    events: [
      { status: 'PENDING', time: '2026-11-28T09:40:00', note: 'Order placed by Multan Traders for 200 meters.' },
      { status: 'CONFIRMED', time: '2026-11-28T11:05:00', note: 'Seller confirmed the order and reserved the stock.' },
      { status: 'DISPATCHED', time: '2026-11-29T16:30:00', note: 'Handed to TCS. Tracking number TCS-88210456.' },
    ],
  },
  'ORD-1040': {
    seller: 'Lahore Textiles',
    contact: { name: 'Asad Rauf', phone: '+92 333 1122334', email: 'buying@faisalabadweavers.pk' },
    delivery: { address: 'Plot 22, Small Industrial Estate', city: 'Faisalabad', postcode: '38000' },
    payment: 'Bank transfer on delivery',
    shipment: { courier: 'Leopards Courier', trackingNo: 'LP-45512093', eta: '2026-11-29' },
    review: {
      rating: 5,
      comment: 'Bundles were sorted by shade exactly as described. Very little waste and fast dispatch.',
    },
    cancelReason: '',
    events: [
      { status: 'PENDING', time: '2026-11-27T08:50:00', note: 'Order placed by Faisalabad Weavers for 1,000 meters.' },
      { status: 'CONFIRMED', time: '2026-11-27T10:20:00', note: 'Seller confirmed the order and reserved the stock.' },
      { status: 'DISPATCHED', time: '2026-11-28T15:10:00', note: 'Handed to Leopards Courier. Tracking number LP-45512093.' },
      { status: 'DELIVERED', time: '2026-11-29T13:45:00', note: 'Seller marked the order as delivered.' },
      { status: 'COMPLETED', time: '2026-11-30T09:30:00', note: 'Buyer left a 5 star review.' },
    ],
  },
  'ORD-1039': {
    seller: 'Lahore Textiles',
    contact: { name: 'Nadia Qureshi', phone: '+92 345 9988776', email: 'procurement@sialkotexporters.pk' },
    delivery: { address: 'Unit 7, Export Processing Zone', city: 'Sialkot', postcode: '51310' },
    payment: 'Letter of credit, 7 days',
    shipment: { courier: null, trackingNo: null, eta: null },
    review: null,
    cancelReason: '',
    events: [
      { status: 'PENDING', time: '2026-11-26T14:05:00', note: 'Order placed by Sialkot Exporters for 150 meters.' },
      { status: 'CONFIRMED', time: '2026-11-26T16:40:00', note: 'Seller confirmed the order and reserved the stock.' },
    ],
  },
};
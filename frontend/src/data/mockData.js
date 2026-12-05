export const mockUsers = {
  seller: { id: 'U-001', name: 'Lahore Textiles', email: 'factory@textilelink.pk', role: 'FACTORY', status: 'APPROVED', initials: 'LT', businessType: 'FACTORY' },
  buyer: { id: 'U-002', name: 'Karachi Fabrics', email: 'shop@textilelink.pk', role: 'SHOP', status: 'CONTACT_VERIFIED', initials: 'KF', businessType: 'SHOP' },
  admin: { id: 'U-003', name: 'Platform Admin', email: 'admin@textilelink.pk', role: 'ADMIN', status: 'APPROVED', initials: 'PA', businessType: 'ADMIN' },
  wholesaler: { id: 'U-004', name: 'Faisalabad Fabrics Wholesale', email: 'wholesale@textilelink.pk', role: 'WHOLESALER', status: 'APPROVED', initials: 'FF', businessType: 'WHOLESALER' }
};

export const mockOrders = [
  { id: 'ORD-1042', buyer: 'Karachi Fabrics', listing: 'Premium Cotton Surplus', qty: 500, unit: 'meters', total: 45000, status: 'PENDING', date: '2026-11-29' },
  { id: 'ORD-1041', buyer: 'Multan Traders', listing: 'Linen Blend Leftover', qty: 200, unit: 'meters', total: 18000, status: 'DISPATCHED', date: '2026-11-28' },
  { id: 'ORD-1040', buyer: 'Faisalabad Weavers', listing: 'Silk Scraps (Bulk)', qty: 1000, unit: 'meters', total: 90000, status: 'COMPLETED', date: '2026-11-27' },
  { id: 'ORD-1039', buyer: 'Sialkot Exporters', listing: 'Denim Off-Cuts', qty: 150, unit: 'meters', total: 13500, status: 'CONFIRMED', date: '2026-11-26' }
];

export const mockListings = [
  { id: 1, title: 'Premium Cotton Surplus', fabricType: 'Cotton', qty: 500, unit: 'meters', price: 90, grade: 'A', seller: 'Lahore Textiles', sellerRating: 4.8, image: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 2, title: 'Linen Blend Leftover', fabricType: 'Linen', qty: 200, unit: 'meters', price: 120, grade: 'B', seller: 'Faisalabad Weavers', sellerRating: 4.6, image: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { id: 3, title: 'Silk Scraps (Bulk)', fabricType: 'Silk', qty: 100, unit: 'meters', price: 250, grade: 'A', seller: 'Karachi Silks', sellerRating: 4.9, image: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { id: 4, title: 'Denim Off-Cuts', fabricType: 'Denim', qty: 800, unit: 'meters', price: 75, grade: 'A', seller: 'Sialkot Denim Co.', sellerRating: 4.7, image: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
  { id: 5, title: 'Organic Khaddar', fabricType: 'Khaddar', qty: 300, unit: 'meters', price: 140, grade: 'A', seller: 'Multan Handlooms', sellerRating: 4.5, image: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { id: 6, title: 'Polyester Blend', fabricType: 'Polyester', qty: 1200, unit: 'meters', price: 60, grade: 'B', seller: 'Faisalabad Mills', sellerRating: 4.4, image: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)' }
];

export const mockPendingSellers = [
  { id: 'V-201', name: 'Sialkot Sports Textiles', email: 'sialkot@sports.pk', ntn: '1234567-8', cnic: '35201-1234567-1', appliedOn: '2026-11-28', businessType: 'FACTORY' },
  { id: 'V-202', name: 'Multan Cotton Mills', email: 'multan@cotton.pk', ntn: '9876543-2', cnic: '36201-9876543-2', appliedOn: '2026-11-29', businessType: 'WHOLESALER' },
  { id: 'V-203', name: 'Gujranwala Fabrics', email: 'gujranwala@fabrics.pk', ntn: '5551234-6', cnic: '34101-5551234-6', appliedOn: '2026-11-30', businessType: 'FACTORY' }
];

// INCOMING = the wholesaler sells to a shop. OUTGOING = the wholesaler buys from a factory.
// Incoming totals add up to PKR 42,000 and outgoing totals to PKR 120,000, matching the dashboard cards.
export const mockWholesalerOrders = [
  { id: 'WO-2203', direction: 'INCOMING', buyerRole: 'SHOP', counterparty: 'Karachi Fabrics', listing: 'Cotton Lawn Repack (Grade A)', qty: 120, unit: 'meters', total: 14400, status: 'PENDING', date: '2026-12-03' },
  { id: 'WO-2202', direction: 'INCOMING', buyerRole: 'SHOP', counterparty: 'Lahore Boutique', listing: 'Poplin Cut Lengths', qty: 130, unit: 'meters', total: 15600, status: 'COMPLETED', date: '2026-12-01' },
  { id: 'WO-2201', direction: 'INCOMING', buyerRole: 'SHOP', counterparty: 'Peshawar Cloth House', listing: 'Khaddar Winter Remnants', qty: 100, unit: 'meters', total: 12000, status: 'DISPATCHED', date: '2026-11-29' },
  { id: 'WP-1105', direction: 'OUTGOING', buyerRole: 'WHOLESALER', counterparty: 'Lahore Textiles', listing: 'Premium Cotton Surplus', qty: 500, unit: 'meters', total: 45000, status: 'PENDING', date: '2026-12-04' },
  { id: 'WP-1104', direction: 'OUTGOING', buyerRole: 'WHOLESALER', counterparty: 'Sialkot Denim Co.', listing: 'Denim Off-Cuts', qty: 400, unit: 'meters', total: 30000, status: 'DISPATCHED', date: '2026-12-02' },
  { id: 'WP-1103', direction: 'OUTGOING', buyerRole: 'WHOLESALER', counterparty: 'Faisalabad Mills', listing: 'Polyester Blend', qty: 750, unit: 'meters', total: 45000, status: 'DISPATCHED', date: '2026-11-28' }
];
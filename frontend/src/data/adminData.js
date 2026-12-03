export const PLATFORM_MONTHLY = [
  { month: 'Jun', gmv: 2140000, orders: 284, factories: 14, wholesalers: 22, shops: 61 },
  { month: 'Jul', gmv: 2580000, orders: 331, factories: 16, wholesalers: 25, shops: 70 },
  { month: 'Aug', gmv: 2310000, orders: 296, factories: 12, wholesalers: 21, shops: 58 },
  { month: 'Sep', gmv: 3260000, orders: 412, factories: 19, wholesalers: 31, shops: 88 },
  { month: 'Oct', gmv: 3980000, orders: 503, factories: 22, wholesalers: 38, shops: 104 },
  { month: 'Nov', gmv: 4820000, orders: 612, factories: 27, wholesalers: 44, shops: 129 },
];

export const PLATFORM_TOTALS = {
  businesses: 1284,
  businessesTrend: 8.4,
  activeListings: 3642,
  activeListingsTrend: 5.2,
};

export const CATEGORY_SHARE = [
  { name: 'Cotton', share: 34, meters: 182400 },
  { name: 'Denim', share: 18, meters: 96500 },
  { name: 'Polyester', share: 15, meters: 80300 },
  { name: 'Lawn and Cambric', share: 12, meters: 64200 },
  { name: 'Silk and Chiffon', share: 11, meters: 58900 },
  { name: 'Linen and Khaddar', share: 10, meters: 53600 },
];

export const MARKET_HEALTH = [
  { label: 'Negotiations that reach a deal', value: 64, hint: 'AI-assisted price talks that end in an order' },
  { label: 'On-time delivery', value: 94, hint: 'Orders delivered by the seller-stated date' },
  { label: 'Sellers replying within 4 hours', value: 88, hint: 'Measured across chat and negotiation' },
  { label: 'Orders reviewed after delivery', value: 71, hint: 'Buyers who leave a rating' },
];

export const ACTIVITY_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'VERIFICATION', label: 'Verification' },
  { key: 'ORDER', label: 'Orders' },
  { key: 'LISTING', label: 'Listings' },
];

export const RECENT_ACTIVITY = [
  { id: 1, type: 'VERIFICATION', tone: 'indigo', text: 'Gujranwala Fabrics submitted NTN and CNIC documents', time: '2 hours ago' },
  { id: 2, type: 'ORDER', tone: 'indigo', text: 'ORD-1042 placed by Karachi Fabrics for PKR 45,000', time: '3 hours ago' },
  { id: 3, type: 'ORDER', tone: 'rose', text: 'Delivery delay reported on ORD-1041 by Multan Traders', time: '5 hours ago' },
  { id: 4, type: 'LISTING', tone: 'indigo', text: 'Multan Handlooms published Organic Khaddar, 300 meters', time: '6 hours ago' },
  { id: 5, type: 'VERIFICATION', tone: 'indigo', text: 'Multan Cotton Mills uploaded a replacement NTN certificate', time: 'Yesterday' },
  { id: 6, type: 'ORDER', tone: 'emerald', text: 'Deal agreed on Denim Off-Cuts at PKR 70 per meter', time: 'Yesterday' },
  { id: 7, type: 'LISTING', tone: 'indigo', text: 'Faisalabad Mills updated stock on Polyester Blend', time: 'Yesterday' },
  { id: 8, type: 'ORDER', tone: 'emerald', text: 'Karachi Silks received a 5 star review from Gujranwala Fabrics', time: '2 days ago' },
];

export const TOP_SELLERS = [
  { id: 'S-101', name: 'Lahore Textiles', businessType: 'FACTORY', city: 'Lahore', listings: 12, orders: 214, gmv: 1286000, rating: 4.8, status: 'APPROVED' },
  { id: 'S-102', name: 'Karachi Silks', businessType: 'WHOLESALER', city: 'Karachi', listings: 9, orders: 341, gmv: 1174000, rating: 4.9, status: 'APPROVED' },
  { id: 'S-103', name: 'Faisalabad Mills', businessType: 'FACTORY', city: 'Faisalabad', listings: 18, orders: 428, gmv: 962000, rating: 4.4, status: 'APPROVED' },
  { id: 'S-104', name: 'Sialkot Denim Co.', businessType: 'FACTORY', city: 'Sialkot', listings: 7, orders: 189, gmv: 618000, rating: 4.7, status: 'APPROVED' },
  { id: 'S-105', name: 'Faisalabad Weavers', businessType: 'WHOLESALER', city: 'Faisalabad', listings: 11, orders: 156, gmv: 540000, rating: 4.6, status: 'APPROVED' },
  { id: 'S-106', name: 'Multan Handlooms', businessType: 'FACTORY', city: 'Multan', listings: 5, orders: 72, gmv: 238000, rating: 4.5, status: 'APPROVED' },
];
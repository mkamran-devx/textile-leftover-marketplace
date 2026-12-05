const LISTINGS = {
  1: { id: 1, title: 'Premium Cotton Surplus', fabricType: 'Cotton', grade: 'A', seller: 'Lahore Textiles', askingPrice: 90, qty: 500 },
  2: { id: 2, title: 'Linen Blend Leftover', fabricType: 'Linen', grade: 'B', seller: 'Faisalabad Weavers', askingPrice: 120, qty: 200 },
  3: { id: 3, title: 'Silk Scraps (Bulk)', fabricType: 'Silk', grade: 'A', seller: 'Karachi Silks', askingPrice: 250, qty: 100 },
  4: { id: 4, title: 'Denim Off-Cuts', fabricType: 'Denim', grade: 'A', seller: 'Sialkot Denim Co.', askingPrice: 75, qty: 800 },
  5: { id: 5, title: 'Organic Khaddar', fabricType: 'Khaddar', grade: 'A', seller: 'Multan Handlooms', askingPrice: 140, qty: 300 },
  6: { id: 6, title: 'Polyester Blend', fabricType: 'Polyester', grade: 'B', seller: 'Faisalabad Mills', askingPrice: 60, qty: 1200 },
};

const orders = [];

function findListing(id) {
  return LISTINGS[Number(id)] || null;
}

function createOrder({ listing, qty, unitPrice }) {
  const order = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    listingId: listing.id,
    listingTitle: listing.title,
    seller: listing.seller,
    qty,
    unit: 'meters',
    unitPrice,
    total: unitPrice * qty,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  return order;
}

module.exports = { findListing, createOrder };
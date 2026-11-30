const prisma = require('../utils/prisma');

exports.createListing = async (req, res) => {
    try {
        const { fabricType, qualityGrade, description, askingPrice, floorPrice, stockTotal, minOrderQty } = req.body;
        const sellerId = req.user.id;

        // 1. ADD SECURITY CHECK: Verify the seller is APPROVED (V-08)
        const seller = await prisma.user.findUnique({ where: { id: sellerId } });
        if (!seller || seller.status !== 'APPROVED') {
            return res.status(403).json({ error: 'Only approved sellers can create listings.' });
        }

        // 2. Validate floor price vs asking price
        if (floorPrice && floorPrice > askingPrice) {
            return res.status(400).json({ error: 'Floor price cannot be higher than asking price.' });
        }

        // 3. Create the listing
        const listing = await prisma.listing.create({
            data: { 
                sellerId, 
                fabricType, 
                qualityGrade, 
                description, 
                askingPrice, 
                floorPrice, 
                stockTotal, 
                minOrderQty: minOrderQty || 50, 
                status: 'DRAFT' 
            }
        });
        
        res.status(201).json({ message: 'Draft listing created.', listing });
    } catch (error) {
        console.error("LISTING ERROR:", error); 
        res.status(500).json({ error: 'Server error.' });
    }
};

exports.publishListing = async (req, res) => {
    try {
        const { listingId } = req.params;
        const listing = await prisma.listing.findUnique({ where: { id: listingId } });
        
        if (!listing) return res.status(404).json({ error: 'Listing not found.' });
        if (listing.sellerId !== req.user.id) return res.status(403).json({ error: 'Unauthorized.' });
        if (listing.stockTotal <= 0) return res.status(400).json({ error: 'Cannot publish with 0 stock.' });

        const published = await prisma.listing.update({ 
            where: { id: listingId }, 
            data: { status: 'PUBLISHED' } 
        });
        res.status(200).json({ message: 'Listing published successfully.', listing: published });
    } catch (error) {
        res.status(500).json({ error: 'Server error.' });
    }
};

exports.browseListings = async (req, res) => {
    try {
        const listings = await prisma.listing.findMany({
            where: { status: 'PUBLISHED' },
            include: { seller: { select: { businessName: true, email: true } } }
        });
        
        // Hide the floor price from buyers!
        const safeListings = listings.map(listing => {
            const { floorPrice, ...safeListing } = listing;
            return safeListing;
        });
        
        res.status(200).json({ count: safeListings.length, listings: safeListings });
    } catch (error) {
        res.status(500).json({ error: 'Server error.' });
    }
};
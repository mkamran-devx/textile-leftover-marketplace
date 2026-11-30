const prisma = require('../utils/prisma');

exports.placeOrder = async (req, res) => {
    try {
        const { listingId, quantity, idempotencyKey } = req.body;
        const buyerId = req.user.id;

        if (!listingId || !quantity || !idempotencyKey) {
            return res.status(400).json({ error: 'Missing required fields.' });
        }

        // 1. Check for duplicate order (Idempotency)
        const existingOrder = await prisma.order.findUnique({ where: { idempotencyKey } });
        if (existingOrder) {
            return res.status(200).json({ message: 'Order already exists (Duplicate request).', order: existingOrder });
        }

        // 2. Start a Database Transaction
        const newOrder = await prisma.$transaction(async (tx) => {
            
            // Step A: Lock the Listing row (SELECT ... FOR UPDATE)
            const listings = await tx.$queryRaw`
                SELECT * FROM "Listing" 
                WHERE id = ${listingId} 
                FOR UPDATE
            `;
            
            const listing = listings[0];
            if (!listing) throw new Error('LISTING_NOT_FOUND');
            if (listing.status !== 'PUBLISHED') throw new Error('LISTING_NOT_AVAILABLE');

            // Step B: Calculate Available Stock
            const availableStock = listing.stockTotal - listing.stockReserved - listing.stockCommitted;
            
            if (quantity > availableStock) {
                throw new Error(`INSUFFICIENT_STOCK: Only ${availableStock} available.`);
            }

            // Step C: Reserve the Stock
            await tx.listing.update({
                where: { id: listingId },
                data: { stockReserved: { increment: quantity } }
            });

            // Step D: Create the Order
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24); 

            return await tx.order.create({
                data: {
                    buyerId,
                    sellerId: listing.sellerId,
                    listingId,
                    quantity,
                    unitPrice: listing.askingPrice,
                    totalPrice: listing.askingPrice * quantity,
                    status: 'PENDING',
                    idempotencyKey,
                    expiresAt
                }
            });
        });

        res.status(201).json({ message: 'Order placed successfully.', order: newOrder });

    } catch (error) {
        console.error("ORDER ERROR:", error.message);
        
        if (error.message === 'LISTING_NOT_FOUND') return res.status(404).json({ error: 'Listing not found.' });
        if (error.message === 'LISTING_NOT_AVAILABLE') return res.status(400).json({ error: 'Listing is not available for purchase.' });
        if (error.message.startsWith('INSUFFICIENT_STOCK')) return res.status(400).json({ error: error.message.split(': ')[1] });
        
        res.status(500).json({ error: 'Server error during order placement.' });
    }
};
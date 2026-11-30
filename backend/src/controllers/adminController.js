const prisma = require('../utils/prisma');

exports.getPendingSellers = async (req, res) => {
    try {
        const sellers = await prisma.user.findMany({
            where: { role: { in: ['FACTORY', 'WHOLESALER'] }, status: 'UNVERIFIED' },
            select: { id: true, email: true, phone: true, role: true, businessName: true, ntn: true, cnic: true, status: true, createdAt: true }
        });
        res.status(200).json({ count: sellers.length, sellers });
    } catch (error) {
        res.status(500).json({ error: 'Server error while fetching sellers.' });
    }
};

exports.reviewSeller = async (req, res) => {
    try {
        const { sellerId, action } = req.body; 
        let newStatus;
        if (action === 'APPROVE') newStatus = 'APPROVED';
        else if (action === 'REJECT') newStatus = 'REJECTED';
        else if (action === 'REQUEST_INFO') newStatus = 'PENDING_REVIEW';
        else return res.status(400).json({ error: 'Invalid action.' });

        const updatedSeller = await prisma.user.update({
            where: { id: sellerId },
            data: { status: newStatus },
        });
        res.status(200).json({ message: `Seller successfully ${action.toLowerCase()}d.`, user: { id: updatedSeller.id, status: updatedSeller.status } });
    } catch (error) {
        res.status(500).json({ error: 'Server error during review.' });
    }
};
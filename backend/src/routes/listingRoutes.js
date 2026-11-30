const express = require('express');
const router = express.Router();
const listingController = require('../controllers/listingController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');

router.post('/', verifyToken, authorizeRole('FACTORY', 'WHOLESALER'), listingController.createListing);
router.patch('/:listingId/publish', verifyToken, authorizeRole('FACTORY', 'WHOLESALER'), listingController.publishListing);
router.get('/', verifyToken, listingController.browseListings);

module.exports = router;
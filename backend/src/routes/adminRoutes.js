const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.use(authorizeRole('ADMIN'));

router.get('/pending-sellers', adminController.getPendingSellers);
router.post('/review-seller', adminController.reviewSeller);

module.exports = router;
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');

router.post('/', verifyToken, authorizeRole('SHOP', 'WHOLESALER'), orderController.placeOrder);

module.exports = router;
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const listingRoutes = require('./src/routes/listingRoutes');
const orderRoutes = require('./src/routes/orderRoutes'); 

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes (Must be BEFORE app.listen)
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/orders', orderRoutes); 

// Test Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'API is running!' });
});

// Start Server (Must be LAST)
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
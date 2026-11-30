const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_fyp_key_2026';

// 1. REGISTER USER (FR-01, FR-02)
exports.register = async (req, res) => {
    try {
        const { email, password, phone, role, businessName, ntn, cnic } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already in use.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Determine initial status based on role
        // Shops are Contact Verified immediately (V-02). Factories/Wholesalers are Unverified until Admin approves (V-04).
        const initialStatus = role === 'SHOP' ? 'CONTACT_VERIFIED' : 'UNVERIFIED';

        // Create user
        const newUser = await prisma.user.create({
            data: {
                email,
                passwordHash,
                phone,
                role,
                status: initialStatus,
                businessName: role !== 'SHOP' ? businessName : null,
                ntn: role !== 'SHOP' ? ntn : null,
                cnic: role !== 'SHOP' ? cnic : null,
            },
        });

        res.status(201).json({
            message: 'User registered successfully.',
            user: { id: newUser.id, email: newUser.email, role: newUser.role, status: newUser.status }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during registration.' });
    }
};

// 2. LOGIN USER (FR-06, FR-08)
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        // Check password
        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        // Check if account is suspended (V-20a-c)
        if (user.status === 'SUSPENDED') {
            return res.status(403).json({ error: 'Account is suspended. Please contact support.' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, role: user.role, status: user.status },
            JWT_SECRET,
            { expiresIn: '1h' } // NFR-04: Token expires in 1 hour
        );

        res.status(200).json({
            message: 'Login successful.',
            token,
            user: { id: user.id, email: user.email, role: user.role, status: user.status }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during login.' });
    }
};
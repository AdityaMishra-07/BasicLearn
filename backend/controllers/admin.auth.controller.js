import 'dotenv/config';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import AdminModel from '../models/admin.model.js';

// Bcrypt configuration
const saltRounds = Number(process.env.SALT_ROUNDS) || 10;

// Generate JWT
const signToken = (adminId) =>
    jwt.sign(
        {
            id: adminId
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        }
    );

// Format admin response
const formatAdminResponse = (admin) => ({
    id: admin._id,
    name: admin.name,
    email: admin.email
});


/**
 * POST /api/auth/register
 * Register a new admin
 */
export const registerAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
            return res.status(400).json({
                message: 'Name, email, and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check if admin already exists
        const existingAdmin = await AdminModel.findOne({
            email: normalizedEmail
        });

        if (existingAdmin) {
            return res.status(409).json({
                message: 'Admin already exists'
            });
        }

        // Hash password
        const hashPassword = await bcrypt.hash(password, saltRounds);

        // Create admin
        const admin = await AdminModel.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashPassword
        });

        // Generate JWT
        const token = signToken(admin._id);

        return res.status(201).json({
            message: 'Admin registered successfully',
            token,
            admin: formatAdminResponse(admin)
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Registration failed',
            error: error.message
        });
    }
};


/**
 * POST /api/auth/login
 * Login existing admin
 */
export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string' ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find admin
        const admin = await AdminModel.findOne({ email: normalizedEmail })

        if (!admin) {
            return res.status(401).json({
                message: "Admin not found",
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generate JWT
        const token = signToken(admin._id);

        return res.status(200).json({
            message: 'Login successful',
            token,
            admin: formatAdminResponse(admin)
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Login failed',
            error: error.message
        });
    }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated admin profile (requires protect middleware).
 */
export const getMe = async (req, res) => {
    res.status(200).json({
        admin: formatAdminResponse(req.admin),
    });
};

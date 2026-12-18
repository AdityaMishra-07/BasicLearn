import "dotenv/config"
import jwt from "jsonwebtoken";
import AdminModel from "../models/admin.model.js";


/**
 * Protect routes by verifying the JWT Bearer token in the Authorization header.
 * Attaches the authenticated admin document (without password) to req.admin.
 */
const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Not authorized: token missing' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const admin = await AdminModel.findById(decoded.id);

        if (!admin) {
            return res.status(401).json({ message: 'Not authorized: admin account not found' });
        }

        req.admin = admin;
        next();

    } catch (error) {
        return res.status(401).json(
            { message: 'Not authorized: invalid or expired token' }
        );
    }
}
export default authMiddleware;
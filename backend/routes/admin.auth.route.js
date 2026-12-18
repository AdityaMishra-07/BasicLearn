import express from 'express';
import { getMe, loginAdmin, registerAdmin } from '../controllers/admin.auth.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const adminAuthRouter = express.Router();

adminAuthRouter.post("/register", registerAdmin);

adminAuthRouter.post("/login", loginAdmin);

adminAuthRouter.patch("/me", authMiddleware, getMe);

export default adminAuthRouter;
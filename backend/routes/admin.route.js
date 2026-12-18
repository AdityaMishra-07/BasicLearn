import express from "express";
import {
    getFeedbacks,
    updateFeedbackStatus,
    deleteFeedback,
} from '../controllers/admin.controller.js'

import authMiddleware from "../middleware/auth.middleware.js";

const adminRouter = express.Router();

// Protected admin routes: apply authMiddleware
adminRouter.get('/', authMiddleware, getFeedbacks);
adminRouter.patch('/:id/status', authMiddleware, updateFeedbackStatus);
adminRouter.delete('/:id', authMiddleware, deleteFeedback);

export default adminRouter;
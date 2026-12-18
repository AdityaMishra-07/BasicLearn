import express from 'express';
import { createFeedback } from '../controllers/feedback.controller.js';

const feedbackRouter = express.Router();

// Public route: users submit feedback at /users
feedbackRouter.post('/', createFeedback);

export default feedbackRouter;
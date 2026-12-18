import FeedbackModel from '../models/feedback.model.js';

/**
 * POST /api/feedback
 * Public endpoint for user feedback submissions.
 */

export const createFeedback = async (req, res, next) => {
    try {
        const { name, age, gender, email, mail, feedback } = req.body;

        const resolvedEmail = email ?? mail;

        const created = await FeedbackModel.create({
            name,
            age,
            gender,
            email: resolvedEmail,
            feedback,
            status: 'pending',
        });

        res.status(201).json({
            success: true,
            message: 'Feedback Submitted Successfully',
            data: created,
        });

    } catch (error) {
        next(error);
    }
};

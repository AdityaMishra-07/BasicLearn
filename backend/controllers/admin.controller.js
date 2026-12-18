import FeedbackModel, { FEEDBACK_STATUSES } from '../models/feedback.model.js';

export const SORT_OPTIONS = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    name_asc: { name: 1, _id: 1 },
    name_desc: { name: -1, _id: -1 },
};

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/admin
 * Protected admin endpoint supporting search by name, status filter, sort, and pagination (10/page default).
 * Query params: page, limit, search, status, sort
 */
export const getFeedbacks = async (req, res) => {
    try {
        const {
            search,
            status,
            sort = "newest",
            page = 1,
            limit = 10
        } = req.query;

        const requestedPage = parseInt(page, 10);
        const requestedLimit = parseInt(limit, 10);

        const currentRequestedPage =
            isNaN(requestedPage) || requestedPage < 1
                ? 1
                : requestedPage;

        const safeLimit =
            isNaN(requestedLimit) || requestedLimit < 1
                ? 10
                : Math.min(requestedLimit, 50);

        let query = {};

        if (search && typeof search === "string") {
            query.name = {
                $regex: escapeRegex(search.trim()),
                $options: "i"
            };
        }

        if (status && typeof status === "string" && status !== "all") {
            const statusValue = status.trim().toLowerCase();

            if (!FEEDBACK_STATUSES.includes(statusValue)) {
                return res.status(400).json({
                    message: `Invalid status filter. Allowed values: all, ${FEEDBACK_STATUSES.join(", ")}`
                });
            }

            query.status = statusValue;
        }

        const sortOrder = sort === "oldest" ? 1 : -1;

        // Correct model reference
        const totalItems = await FeedbackModel.countDocuments(query);

        const totalPages = Math.ceil(totalItems / safeLimit);

        const currentPage =
            totalPages > 0
                ? Math.min(currentRequestedPage, totalPages)
                : 1;

        const skip = (currentPage - 1) * safeLimit;

        // Correct model reference
        const feedbacks = await FeedbackModel.find(query)
            .sort({ createdAt: sortOrder, _id: sortOrder })
            .skip(skip)
            .limit(safeLimit);

        return res.status(200).json({
            data: feedbacks,
            pagination: {
                totalItems,
                totalPages,
                currentPage,
                limit: safeLimit,
                hasNextPage: currentPage < totalPages,
                hasPrevPage: currentPage > 1
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch feedbacks",
            error: error.message
        });
    }
};

/** Update
 * PATCH /api/admin/:id/status
 * Protected admin endpoint to update the review status of a feedback entry.
 */
export const updateFeedbackStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Allowed values only
        if (!FEEDBACK_STATUSES.includes(status)) {
            return res.status(400).json({
                msg: "Invalid status value"
            });
        }

        const user = await FeedbackModel.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: 'Feedback entry not found'
            });
        }

        res.status(200).json({
            message: 'Feedback status updated',
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            msg: "Status update failed",
            error: error.message
        });
    }
};

/** delete single users
 * DELETE /api/admin/:id
 * Protected admin endpoint to remove a feedback entry.
 */
export const deleteFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await FeedbackModel.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({
                message: 'Feedback entry not found'
            });
        }

        res.status(200).json({
            message: 'Feedback deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            msg: "Delete failed",
            error: error.message
        });
    }
};






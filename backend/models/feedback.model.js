import mongoose from 'mongoose';
export const FEEDBACK_STATUSES = ['pending', 'reviewed', 'resolved'];
export const GENDERS = ['Male', 'Female', 'Other'];

const feedbackSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true
        },

        age: {
            type: Number,
            required: [true, 'Age is required'],
            min: [1, 'Age must be at least 1'],
            max: [120, 'Age must be at most 120'],
        },

        gender: {
            type: String,
            required: [true, 'Gender is required'],
            enum: {
                values: GENDERS,
                message: 'Gender must be Male, Female, or Other',
            },
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },

        feedback: {
            type: String,
            required: [true, 'Feedback is required'],
            trim: true,
        },

        status: {
            type: String,
            enum: {
                values: FEEDBACK_STATUSES,
                message: 'Status must be pending, reviewed, or resolved',
            },
            default: 'pending',
        },
    },
    { timestamps: true }
);

// Indexes for fast filtering by status and sorting by submission date
feedbackSchema.index({ createdAt: -1 });
feedbackSchema.index({ status: 1, createdAt: -1 });


// Prevent OverwriteModelError on Vercel
const FeedbackModel = mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema);
export default FeedbackModel;

import { useState } from 'react';
import { API } from '../api/axios';

const INITIAL_FORM = {
  name: '',
  age: '',
  gender: '',
  email: '',
  feedback: '',
};

export default function UsersPage() {
  // Form state
  const [formData, setFormData] = useState(INITIAL_FORM);

  // UI states
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear old messages while editing
    setError('');
    setSuccess('');
  };

  // Validate form before API request
  const validateForm = () => {
    const { name, age, gender, email, feedback } = formData;

    if (!name.trim()) return 'Name is required';

    if (!age || Number(age) < 1 || Number(age) > 120) {
      return 'Please enter a valid age between 1 and 120';
    }

    if (!gender) return 'Please select your gender';

    if (!email.trim()) return 'Email is required';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address';
    }

    if (!feedback.trim()) return 'Feedback is required';

    return '';
  };

  // Submit feedback
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (submitting) return;

    setError('');
    setSuccess('');

    // Frontend validation
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        age: Number(formData.age),
        gender: formData.gender,
        email: formData.email.trim().toLowerCase(),
        feedback: formData.feedback.trim(),
      };

      // Centralized API call
      const response = await API.feedback.submit(payload);

      setSuccess(
        response.data.message || 'Feedback submitted successfully!'
      );

      // Reset form after successful submission
      setFormData({ ...INITIAL_FORM });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit feedback. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <main>
      <h1>User Feedback Form</h1>
      <p>Submit your details and feedback below.</p>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />
        </label>

        <label>
          Age
          <input
            type="number"
            name="age"
            value={formData.age}
            onChange={handleChange}
            placeholder="Enter your age"
            min="1"
            max="120"
            required
          />
        </label>

        <label>
          Gender
          <select name="gender" value={formData.gender} onChange={handleChange} required>
            <option value="">-- Select Gender --</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label>
          Mail (Email)
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </label>

        <label>
          Feedback
          <textarea
            name="feedback"
            rows="4"
            value={formData.feedback}
            onChange={handleChange}
            placeholder="Write your feedback..."
            required
          />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </main>
  );
}


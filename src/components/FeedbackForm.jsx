import React, { useState } from 'react';
import { eyeCheckAPI } from '../utils/api';

export default function FeedbackForm({ analysisId, initialResult }) {
  const [rating, setRating] = useState(3);
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [customPrescription, setCustomPrescription] = useState({
    OD: { SPH: '', CYL: '', AXIS: '', ADD: '' },
    OS: { SPH: '', CYL: '', AXIS: '', ADD: '' }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await eyeCheckAPI.submitFeedback(
        analysisId,
        rating,
        comments,
        customPrescription
      );
      setSubmitted(true);
    } catch (error) {
      console.error('Feedback submission failed:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="feedback-success">
        <h3>Thank you for your feedback!</h3>
        <p>Your feedback will help improve our AI models.</p>
      </div>
    );
  }

  return (
    <div className="feedback-form">
      <h3>Help Improve Accuracy</h3>
      <p>Your feedback helps train our AI models to be more accurate.</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>How accurate was this analysis?</label>
          <div className="rating-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`star ${star <= rating ? 'active' : ''}`}
                onClick={() => setRating(star)}
              >
                ★
              </button>
            ))}
          </div>
          <div className="rating-labels">
            <span>Poor</span>
            <span>Excellent</span>
          </div>
        </div>

        <div className="form-group">
          <label>Comments (optional)</label>
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Any additional feedback about the analysis..."
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Actual Prescription (if known)</label>
          <div className="prescription-inputs">
            <div className="eye-input">
              <strong>Right Eye (OD)</strong>
              <input
                type="number"
                step="0.25"
                placeholder="SPH"
                value={customPrescription.OD.SPH}
                onChange={(e) => setCustomPrescription({
                  ...customPrescription,
                  OD: { ...customPrescription.OD, SPH: e.target.value }
                })}
              />
              <input
                type="number"
                step="0.25"
                placeholder="CYL"
                value={customPrescription.OD.CYL}
                onChange={(e) => setCustomPrescription({
                  ...customPrescription,
                  OD: { ...customPrescription.OD, CYL: e.target.value }
                })}
              />
              <input
                type="number"
                min="0"
                max="180"
                placeholder="AXIS"
                value={customPrescription.OD.AXIS}
                onChange={(e) => setCustomPrescription({
                  ...customPrescription,
                  OD: { ...customPrescription.OD, AXIS: e.target.value }
                })}
              />
            </div>
            <div className="eye-input">
              <strong>Left Eye (OS)</strong>
              <input
                type="number"
                step="0.25"
                placeholder="SPH"
                value={customPrescription.OS.SPH}
                onChange={(e) => setCustomPrescription({
                  ...customPrescription,
                  OS: { ...customPrescription.OS, SPH: e.target.value }
                })}
              />
              <input
                type="number"
                step="0.25"
                placeholder="CYL"
                value={customPrescription.OS.CYL}
                onChange={(e) => setCustomPrescription({
                  ...customPrescription,
                  OS: { ...customPrescription.OS, CYL: e.target.value }
                })}
              />
              <input
                type="number"
                min="0"
                max="180"
                placeholder="AXIS"
                value={customPrescription.OS.AXIS}
                onChange={(e) => setCustomPrescription({
                  ...customPrescription,
                  OS: { ...customPrescription.OS, AXIS: e.target.value }
                })}
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="submit-btn">
          {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
}
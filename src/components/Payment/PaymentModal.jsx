import React, { useState, useEffect } from 'react'
import { paymentService } from '../../services/paymentService'
import './PaymentModal.css'

const PaymentModal = ({ planType, planId, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    contact: ''
  })

  useEffect(() => {
    // Initialize Razorpay
    paymentService.initRazorpay()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Create payment order
      const orderData = await paymentService.createPaymentOrder(
        planType,
        planId,
        customerDetails
      )

      if (!orderData.success) {
        throw new Error(orderData.error || 'Failed to create order')
      }

      // Open Razorpay checkout
      await paymentService.openRazorpayCheckout(
        orderData,
        (successResult) => {
          setLoading(false)
          onSuccess(successResult)
        },
        (error) => {
          setLoading(false)
          setError(error.message)
        }
      )

    } catch (error) {
      setLoading(false)
      setError(error.message)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setCustomerDetails(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <div className="modal-header">
          <h2>Complete Payment</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={customerDetails.name}
                onChange={handleInputChange}
                required
                placeholder="Enter your full name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={customerDetails.email}
                onChange={handleInputChange}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact">Phone Number *</label>
              <input
                type="tel"
                id="contact"
                name="contact"
                value={customerDetails.contact}
                onChange={handleInputChange}
                required
                placeholder="Enter your phone number"
                pattern="[0-9]{10}"
                title="Please enter a valid 10-digit phone number"
              />
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="payment-info">
              <p>You will be redirected to Razorpay's secure payment page</p>
              <p className="secure-badge">🔒 100% Secure Payment</p>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading || !customerDetails.name || !customerDetails.email || !customerDetails.contact}
              >
                {loading ? 'Processing...' : 'Proceed to Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PaymentModal
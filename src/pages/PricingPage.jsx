import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { paymentService } from '../services/paymentService'
import PaymentModal from '../components/Payment/PaymentModal'
import './PricingPage.css'

const PricingPage = () => {
  const { user, userProfile } = useAuth()
  const [plans, setPlans] = useState({
    subscriptionPlans: paymentService.subscriptionPlans,
    creditPacks: paymentService.creditPacks
  })
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  useEffect(() => {
    // Fetch latest plans from backend
    paymentService.getPlans().then(data => {
      if (data.success && data.plans) {
        setPlans(data.plans)
      }
    })
  }, [])

  const handleBuyNow = (planType, plan) => {
    if (!user) {
      alert('Please login to make a purchase')
      return
    }

    setSelectedPlan({ type: planType, ...plan })
    setShowPaymentModal(true)
  }

  const handlePaymentSuccess = (result) => {
    setShowPaymentModal(false)
    setPaymentSuccess(true)
    
    // Refresh user profile to update credits
    // You might want to implement this in your auth context
    setTimeout(() => {
      setPaymentSuccess(false)
    }, 5000)
  }

  const formatCurrency = (amount) => {
    // Convert paise to INR
    const inr = amount / 100
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(inr)
  }

  return (
    <div className="pricing-page">
      {/* Payment Success Message */}
      {paymentSuccess && (
        <div className="payment-success-banner">
          <div className="success-content">
            <span className="success-icon">✅</span>
            <div>
              <h3>Payment Successful!</h3>
              <p>Your purchase has been completed successfully. Credits have been added to your account.</p>
            </div>
            <button onClick={() => setPaymentSuccess(false)} className="close-banner">×</button>
          </div>
        </div>
      )}

      <div className="pricing-header">
        <h1>Choose Your Plan</h1>
        <p>Select the perfect plan for your vision screening needs</p>
        
        {userProfile && (
          <div className="current-plan-banner">
            <div className="plan-info">
              <span className="plan-name">Current Plan: <strong>{userProfile.plan?.toUpperCase() || 'FREE'}</strong></span>
              <span className="plan-credits">Available Credits: <strong>{userProfile.credits || 0}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Credit Packs Section */}
      <section className="credit-packs-section">
        <h2>Buy Analysis Credits</h2>
        <p className="section-subtitle">Perfect for occasional use. Credits never expire.</p>
        
        <div className="credit-packs-grid">
          {plans.creditPacks.map((pack) => (
            <div 
              key={pack.id} 
              className={`credit-pack-card ${pack.popular ? 'popular' : ''} ${pack.bestValue ? 'best-value' : ''}`}
            >
              {pack.popular && <div className="popular-badge">Most Popular</div>}
              {pack.bestValue && <div className="best-value-badge">Best Value</div>}
              
              <div className="pack-header">
                <h3>{pack.name}</h3>
                <div className="pack-price">
                  <div className="amount">{formatCurrency(pack.amount)}</div>
                  {pack.value_per_credit && (
                    <div className="per-credit">
                      {formatCurrency(pack.value_per_credit * 100)} per analysis
                    </div>
                  )}
                </div>
              </div>
              
              <div className="pack-credits">
                <span className="credits-count">{pack.credits}</span>
                <span className="credits-label">analysis credits</span>
              </div>
              
              <p className="pack-description">{pack.description}</p>
              
              <ul className="pack-features">
                <li>✓ One-time purchase</li>
                <li>✓ Credits never expire</li>
                <li>✓ Use anytime</li>
                <li>✓ No subscription required</li>
              </ul>
              
              <button
                onClick={() => handleBuyNow('credit_pack', pack)}
                className="buy-button"
              >
                Buy Now - {formatCurrency(pack.amount)}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Subscription Plans Section */}
      <section className="subscription-plans-section">
        <h2>Subscription Plans</h2>
        <p className="section-subtitle">Unlock unlimited access with recurring billing</p>
        
        <div className="subscription-plans-grid">
          {plans.subscriptionPlans.map((plan) => (
            <div 
              key={plan.id} 
              className={`subscription-plan-card ${plan.popular ? 'popular' : ''}`}
            >
              {plan.popular && <div className="popular-badge">Most Popular</div>}
              
              <div className="plan-header">
                <h3>{plan.name}</h3>
                <div className="plan-price">
                  <div className="amount">{formatCurrency(plan.amount)}</div>
                  <div className="interval">per {plan.interval}</div>
                </div>
              </div>
              
              <div className="plan-credits">
                <span className="credits-count">{plan.credits}</span>
                <span className="credits-label">analyses per {plan.interval}</span>
              </div>
              
              <p className="plan-description">{plan.description}</p>
              
              <ul className="plan-features">
                {plan.features.map((feature, index) => (
                  <li key={index}>✓ {feature}</li>
                ))}
              </ul>
              
              <button
                onClick={() => handleBuyNow('subscription', plan)}
                className="subscribe-button"
              >
                Subscribe - {formatCurrency(plan.amount)}/{plan.interval}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="comparison-section">
        <h2>Plan Comparison</h2>
        <div className="comparison-table">
          <table>
            <thead>
              <tr>
                <th>Features</th>
                <th>Free</th>
                <th>Basic</th>
                <th>Professional</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Monthly Analyses</td>
                <td>5</td>
                <td>30</td>
                <td>100</td>
              </tr>
              <tr>
                <td>Advanced Detection</td>
                <td>❌</td>
                <td>✅</td>
                <td>✅</td>
              </tr>
              <tr>
                <td>History Retention</td>
                <td>30 days</td>
                <td>6 months</td>
                <td>Lifetime</td>
              </tr>
              <tr>
                <td>Priority Support</td>
                <td>❌</td>
                <td>❌</td>
                <td>✅</td>
              </tr>
              <tr>
                <td>Family Sharing</td>
                <td>❌</td>
                <td>❌</td>
                <td>Up to 5 users</td>
              </tr>
              <tr>
                <td>Export Features</td>
                <td>❌</td>
                <td>❌</td>
                <td>✅</td>
              </tr>
              <tr>
                <td>Price</td>
                <td>Free</td>
                <td>₹999/month</td>
                <td>₹2,999/month</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
        <PaymentModal
          planType={selectedPlan.type}
          planId={selectedPlan.id}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}

export default PricingPage
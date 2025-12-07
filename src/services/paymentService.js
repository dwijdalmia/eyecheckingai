import { loadScript } from '@razorpay/checkout'

export const paymentService = {
  // Plans configuration (in INR)
  subscriptionPlans: [
    {
      id: 'basic_monthly',
      name: 'Basic Plan (Monthly)',
      description: 'Perfect for individuals',
      amount: 99900, // ₹999.00 in paise
      amount_display: '₹999',
      interval: 'month',
      credits: 30,
      popular: false,
      features: [
        '30 analyses per month',
        'Basic defect detection',
        'History for 6 months',
        'Email support'
      ]
    },
    {
      id: 'pro_monthly',
      name: 'Professional Plan (Monthly)',
      description: 'For serious users',
      amount: 299900, // ₹2,999.00 in paise
      amount_display: '₹2,999',
      interval: 'month',
      credits: 100,
      popular: true,
      features: [
        '100 analyses per month',
        'Advanced defect detection',
        'Lifetime history',
        'Priority support',
        'Family sharing (up to 5 users)',
        'Export capabilities'
      ]
    },
    {
      id: 'pro_yearly',
      name: 'Professional Plan (Yearly)',
      description: 'Save 16% with annual billing',
      amount: 2999900, // ₹29,999.00 in paise
      amount_display: '₹29,999',
      interval: 'year',
      credits: 1200,
      features: [
        '100 analyses per month',
        'All Pro features',
        '2 months free',
        'Priority feature requests'
      ]
    }
  ],

  creditPacks: [
    {
      id: 'credits_10',
      name: '10 Analysis Credits',
      amount: 49900, // ₹499.00 in paise
      amount_display: '₹499',
      credits: 10,
      description: 'Perfect for occasional use',
      value_per_credit: 49.9, // ₹ per credit
      popular: false
    },
    {
      id: 'credits_50',
      name: '50 Analysis Credits',
      amount: 199900, // ₹1,999.00 in paise
      amount_display: '₹1,999',
      credits: 50,
      description: 'Best value for regular users',
      value_per_credit: 39.98, // ₹ per credit
      popular: true
    },
    {
      id: 'credits_200',
      name: '200 Analysis Credits',
      amount: 699900, // ₹6,999.00 in paise
      amount_display: '₹6,999',
      credits: 200,
      description: 'Maximum savings',
      value_per_credit: 34.995, // ₹ per credit
      bestValue: true
    }
  ],

  // Initialize Razorpay
  initRazorpay: async () => {
    try {
      await loadScript({
        src: 'https://checkout.razorpay.com/v1/checkout.js'
      })
      return true
    } catch (error) {
      console.error('Failed to load Razorpay:', error)
      return false
    }
  },

  // Create payment order
  createPaymentOrder: async (planType, planId, customerDetails = {}) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          plan_type: planType,
          plan_id: planId,
          customer_details: customerDetails
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create payment order')
      }

      return await response.json()
    } catch (error) {
      console.error('Payment order error:', error)
      throw error
    }
  },

  // Open Razorpay checkout
  openRazorpayCheckout: async (orderData, onSuccess, onError) => {
    try {
      // Initialize Razorpay if not already loaded
      await paymentService.initRazorpay()

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'EyeCheck AI',
        description: orderData.plan_details.name,
        order_id: orderData.order_id,
        handler: async function (response) {
          // Verify payment on backend
          const verifyResult = await paymentService.verifyPayment(
            orderData.order_id,
            response.razorpay_payment_id,
            response.razorpay_signature
          )

          if (verifyResult.success) {
            onSuccess(verifyResult)
          } else {
            onError(new Error('Payment verification failed'))
          }
        },
        prefill: {
          name: orderData.customer_details.name || '',
          email: orderData.customer_details.email || '',
          contact: orderData.customer_details.contact || ''
        },
        notes: {
          plan_type: orderData.plan_type,
          plan_id: orderData.plan_id
        },
        theme: {
          color: '#4361ee'
        },
        modal: {
          ondismiss: function() {
            onError(new Error('Payment cancelled by user'))
          }
        }
      }

      // For subscriptions
      if (orderData.subscription_id) {
        options.subscription_id = orderData.subscription_id
      }

      const rzp = new window.Razorpay(options)
      rzp.open()

    } catch (error) {
      console.error('Razorpay checkout error:', error)
      onError(error)
    }
  },

  // Verify payment
  verifyPayment: async (orderId, paymentId, signature) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/payments/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: signature
        })
      })

      if (!response.ok) {
        throw new Error('Payment verification failed')
      }

      return await response.json()
    } catch (error) {
      console.error('Payment verification error:', error)
      throw error
    }
  },

  // Get available plans
  getPlans: async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/payments/plans`)
      if (!response.ok) throw new Error('Failed to fetch plans')
      return await response.json()
    } catch (error) {
      console.error('Error fetching plans:', error)
      return {
        subscriptionPlans: paymentService.subscriptionPlans,
        creditPacks: paymentService.creditPacks
      }
    }
  },

  // Get Razorpay key
  getRazorpayKey: async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/payments/key`)
      if (!response.ok) throw new Error('Failed to get Razorpay key')
      return await response.json()
    } catch (error) {
      console.error('Error getting Razorpay key:', error)
      return null
    }
  }
}
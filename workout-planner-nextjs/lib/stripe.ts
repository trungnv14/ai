import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
})

export const SUBSCRIPTION_PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    features: [
      'Basic workout generation',
      'Export to text',
      '10 workouts per month',
      'Community support'
    ],
    limits: { 
      workoutsPerMonth: 10,
      progressTracking: false,
      analytics: false,
      nutritionPlanning: false
    }
  },
  PREMIUM: {
    name: 'Premium',
    price: 9.99,
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID,
    features: [
      'Unlimited workouts',
      'Progress tracking',
      'Advanced analytics',
      'Workout history',
      'Custom exercises',
      'Achievement system',
      'Priority support'
    ],
    limits: {
      workoutsPerMonth: -1,
      progressTracking: true,
      analytics: true,
      nutritionPlanning: false,
      exerciseLibrary: false
    }
  },
  PROFESSIONAL: {
    name: 'Professional', 
    price: 19.99,
    priceId: process.env.STRIPE_PROFESSIONAL_PRICE_ID,
    features: [
      'All Premium features',
      'AI form analysis',
      'Video exercise library',
      'Nutrition planning',
      'Goal tracking',
      'Personal AI coach',
      'Export to PDF',
      'Priority support'
    ],
    limits: {
      workoutsPerMonth: -1,
      progressTracking: true,
      analytics: true,
      nutritionPlanning: true,
      exerciseLibrary: true,
      aiFormAnalysis: true
    }
  }
}

export function getSubscriptionLimits(tier: string) {
  return SUBSCRIPTION_PLANS[tier as keyof typeof SUBSCRIPTION_PLANS]?.limits || SUBSCRIPTION_PLANS.FREE.limits
}

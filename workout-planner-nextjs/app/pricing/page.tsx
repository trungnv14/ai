'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { loadStripe } from '@stripe/stripe-js'
import { Check, Crown, Zap, Star } from 'lucide-react'
import toast from 'react-hot-toast'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const plans = [
  {
    name: 'Free',
    price: 0,
    period: 'forever',
    description: 'Perfect for getting started',
    features: [
      '10 workouts per month',
      'Basic exercise library',
      'Export to text',
      'Community support'
    ],
    limitations: [
      'Limited workout generation',
      'No progress tracking',
      'No analytics'
    ],
    buttonText: 'Current Plan',
    popular: false,
    priceId: null
  },
  {
    name: 'Premium',
    price: 9.99,
    period: 'month',
    description: 'Most popular for fitness enthusiasts',
    features: [
      'Unlimited workouts',
      'Progress tracking & analytics',
      'Workout history',
      'Achievement system',
      'Custom exercises',
      'Advanced export options',
      'Priority support'
    ],
    limitations: [],
    buttonText: 'Upgrade to Premium',
    popular: true,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID
  },
  {
    name: 'Professional',
    price: 19.99,
    period: 'month',
    description: 'For serious athletes and trainers',
    features: [
      'All Premium features',
      'AI form analysis',
      'Video exercise library',
      'Nutrition planning',
      'Goal tracking',
      'Personal AI coach',
      'Export to PDF',
      'White-label options',
      'API access'
    ],
    limitations: [],
    buttonText: 'Upgrade to Pro',
    popular: false,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID
  }
]

export default function PricingPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const handleSubscribe = async (priceId: string) => {
    if (!session) {
      router.push('/auth/signin')
      return
    }

    setLoading(priceId)
    
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId })
      })
      
      const { sessionId } = await response.json()
      const stripe = await stripePromise
      
      if (stripe) {
        await stripe.redirectToCheckout({ sessionId })
      }
    } catch (error) {
      console.error('Subscription error:', error)
      toast.error('Failed to start checkout process')
    } finally {
      setLoading(null)
    }
  }

  const currentPlan = session?.user?.subscription || 'FREE'

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <button onClick={() => router.back()} className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
            <span>←</span>
            <span>Back</span>
          </button>
          <div className="flex items-center space-x-2">
            <span className="text-2xl">💪</span>
            <span className="text-xl font-bold text-gray-900">AI Workout</span>
          </div>
          <div></div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Fitness Journey
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Unlock premium features to supercharge your workouts
          </p>
          {session && (
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm">
              Current plan: <strong className="ml-1">{currentPlan}</strong>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <PricingCard
              key={plan.name}
              plan={plan}
              isCurrentPlan={currentPlan === plan.name.toUpperCase()}
              onSubscribe={handleSubscribe}
              loading={loading === plan.priceId}
            />
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Frequently Asked Questions
          </h2>
          <div className="space-y-8">
            <FAQItem
              question="Can I cancel my subscription anytime?"
              answer="Yes, you can cancel your subscription at any time. You'll continue to have access to premium features until the end of your billing period."
            />
            <FAQItem
              question="What payment methods do you accept?"
              answer="We accept all major credit cards (Visa, MasterCard, American Express) through our secure Stripe payment processor."
            />
            <FAQItem
              question="Is there a free trial?"
              answer="Yes! The Free plan gives you access to basic features with 10 workouts per month. You can upgrade anytime to unlock more features."
            />
            <FAQItem
              question="Can I change plans later?"
              answer="Absolutely! You can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle."
            />
          </div>
        </div>
      </div>
    </div>
  )
}

interface PricingCardProps {
  plan: any
  isCurrentPlan: boolean
  onSubscribe: (priceId: string) => void
  loading: boolean
}

function PricingCard({ plan, isCurrentPlan, onSubscribe, loading }: PricingCardProps) {
  return (
    <div className={`relative rounded-2xl border-2 p-8 ${
      plan.popular 
        ? 'border-blue-500 bg-blue-50 shadow-xl scale-105' 
        : 'border-gray-200 bg-white shadow-lg'
    }`}>
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-medium">
            Most Popular
          </span>
        </div>
      )}

      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
        <div className="mb-4">
          <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
          {plan.price > 0 && <span className="text-gray-600">/{plan.period}</span>}
        </div>
        <p className="text-gray-600">{plan.description}</p>
      </div>

      <ul className="space-y-4 mb-8">
        {plan.features.map((feature: string, index: number) => (
          <li key={index} className="flex items-center space-x-3">
            <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
            <span className="text-gray-700">{feature}</span>
          </li>
        ))}
        {plan.limitations.map((limitation: string, index: number) => (
          <li key={index} className="flex items-center space-x-3 opacity-60">
            <span className="w-5 h-5 text-gray-400 flex-shrink-0">✕</span>
            <span className="text-gray-500 line-through">{limitation}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => plan.priceId && onSubscribe(plan.priceId)}
        disabled={isCurrentPlan || loading || !plan.priceId}
        className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
          isCurrentPlan
            ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
            : plan.popular
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-gray-900 text-white hover:bg-gray-800'
        }`}
      >
        {loading ? 'Processing...' : isCurrentPlan ? 'Current Plan' : plan.buttonText}
      </button>
    </div>
  )
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="border-b border-gray-200 pb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full text-left"
      >
        <h3 className="text-lg font-medium text-gray-900">{question}</h3>
        <span className="text-gray-500">{isOpen ? '−' : '+'}</span>
      </button>
      {isOpen && (
        <p className="mt-4 text-gray-600">{answer}</p>
      )}
    </div>
  )
}

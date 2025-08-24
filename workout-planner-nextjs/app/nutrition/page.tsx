'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import NutritionPlanner from '@/components/nutrition/NutritionPlanner'
import NutritionHistory from '@/components/nutrition/NutritionHistory'
import MacroCalculator from '@/components/nutrition/MacroCalculator'
import { Apple, Calculator, Target, TrendingUp } from 'lucide-react'

export default function NutritionPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('planner')

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }

    // Check if user has access to nutrition planning
    const userSubscription = session.user?.subscription || 'FREE'
    if (userSubscription === 'FREE') {
      router.push('/pricing')
      return
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-40 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!session) {
    return null
  }

  const userSubscription = session.user?.subscription || 'FREE'
  if (userSubscription === 'FREE') {
    return null
  }

  const tabs = [
    { id: 'planner', name: 'Meal Planner', icon: Apple },
    { id: 'calculator', name: 'Macro Calculator', icon: Calculator },
    { id: 'history', name: 'Nutrition History', icon: TrendingUp },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-lg p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">Nutrition Planning 🥗</h1>
          <p className="text-green-100">
            Plan your meals and track your nutrition to complement your workouts
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'planner' && <NutritionPlanner />}
          {activeTab === 'calculator' && <MacroCalculator />}
          {activeTab === 'history' && <NutritionHistory />}
        </div>
      </div>
    </DashboardLayout>
  )
}

'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/layout/DashboardLayout'
import WorkoutHistory from '@/components/workouts/WorkoutHistory'
import ProgressDashboard from '@/components/progress/ProgressDashboard'
import QuickActions from '@/components/dashboard/QuickActions'
import StatsOverview from '@/components/dashboard/StatsOverview'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'workouts', name: 'Workouts', icon: '💪' },
    { id: 'progress', name: 'Progress', icon: '📈' },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
          <h1 className="text-2xl font-bold">
            Welcome back, {session.user?.name || 'Fitness Enthusiast'}! 👋
          </h1>
          <p className="text-blue-100 mt-2">
            Ready to crush your fitness goals today?
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <StatsOverview />
              <QuickActions />
            </div>
          )}
          
          {activeTab === 'workouts' && <WorkoutHistory />}
          
          {activeTab === 'progress' && <ProgressDashboard />}
        </div>
      </div>
    </DashboardLayout>
  )
}

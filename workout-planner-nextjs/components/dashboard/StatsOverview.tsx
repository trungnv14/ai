'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

interface Stats {
  totalWorkouts: number
  completedWorkouts: number
  currentStreak: number
  totalTime: number
  averageRating: number
  thisWeekWorkouts: number
}

export default function StatsOverview() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.id) {
      fetchStats()
    }
  }, [session])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/progress?range=month')
      if (response.ok) {
        const data = await response.json()
        setStats({
          totalWorkouts: data.totalWorkouts,
          completedWorkouts: data.workoutsCompleted,
          currentStreak: data.currentStreak,
          totalTime: data.totalTime,
          averageRating: data.averageRating,
          thisWeekWorkouts: data.weeklyProgress?.slice(-1)[0] || 0
        })
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg p-6 shadow-sm animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total Workouts',
      value: stats?.totalWorkouts || 0,
      icon: '💪',
      color: 'blue',
      subtitle: `${stats?.completedWorkouts || 0} completed`
    },
    {
      title: 'Current Streak',
      value: stats?.currentStreak || 0,
      icon: '🔥',
      color: 'orange',
      subtitle: 'days in a row'
    },
    {
      title: 'Total Time',
      value: Math.round((stats?.totalTime || 0) / 60),
      icon: '⏱️',
      color: 'green',
      subtitle: 'hours exercised'
    },
    {
      title: 'Average Rating',
      value: stats?.averageRating ? stats.averageRating.toFixed(1) : '0.0',
      icon: '⭐',
      color: 'purple',
      subtitle: 'out of 5.0'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card, index) => (
        <StatCard key={index} {...card} />
      ))}
    </div>
  )
}

interface StatCardProps {
  title: string
  value: string | number
  icon: string
  color: string
  subtitle: string
}

function StatCard({ title, value, icon, color, subtitle }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200'
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}>
          <span className="text-xl">{icon}</span>
        </div>
      </div>
    </div>
  )
}

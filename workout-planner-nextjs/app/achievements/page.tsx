'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import AchievementCard from '@/components/achievements/AchievementCard'
import { Trophy, Star, Zap, Target, Calendar } from 'lucide-react'

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category: string
  requirement: number
  points: number
  progress: number
  isUnlocked: boolean
  unlockedAt?: Date
}

interface UserStats {
  level: number
  totalPoints: number
  currentStreak: number
  longestStreak: number
  workoutsCompleted: number
  totalTimeExercised: number
}

export default function AchievementsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }
    fetchAchievements()
    fetchUserStats()
  }, [session, status, router])

  const fetchAchievements = async () => {
    try {
      const response = await fetch('/api/achievements')
      if (response.ok) {
        const data = await response.json()
        setAchievements(data.achievements)
      }
    } catch (error) {
      console.error('Failed to fetch achievements:', error)
    }
  }

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/user/stats')
      if (response.ok) {
        const data = await response.json()
        setUserStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch user stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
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

  const categories = [
    { id: 'all', name: 'All', icon: Trophy },
    { id: 'streak', name: 'Streaks', icon: Zap },
    { id: 'strength', name: 'Strength', icon: Target },
    { id: 'consistency', name: 'Consistency', icon: Calendar },
    { id: 'milestone', name: 'Milestones', icon: Star }
  ]

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory)

  const unlockedCount = achievements.filter(a => a.isUnlocked).length
  const totalPoints = achievements.filter(a => a.isUnlocked).reduce((sum, a) => sum + a.points, 0)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Achievements</h1>
          <p className="text-gray-600">Track your fitness journey and unlock rewards</p>
        </div>

        {/* User Level & Stats */}
        {userStats && (
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Level {userStats.level}</h2>
                <p className="text-blue-100">{totalPoints} points earned</p>
                <p className="text-blue-100">{unlockedCount} of {achievements.length} achievements unlocked</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-blue-100">Current Streak</div>
                <div className="text-3xl font-bold">{userStats.currentStreak}</div>
                <div className="text-sm text-blue-100">days</div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-4">
              <div className="bg-blue-500 rounded-full h-2">
                <div 
                  className="bg-white rounded-full h-2 transition-all duration-300"
                  style={{ width: `${(totalPoints % 1000) / 10}%` }}
                />
              </div>
              <p className="text-xs text-blue-100 mt-1">
                {1000 - (totalPoints % 1000)} points to next level
              </p>
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => {
            const Icon = category.icon
            const count = category.id === 'all' 
              ? achievements.length 
              : achievements.filter(a => a.category === category.id).length
            
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{category.name}</span>
                <span className="bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs">
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
            />
          ))}
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No achievements found</h3>
            <p className="text-gray-500">
              {selectedCategory === 'all' 
                ? "Start working out to unlock your first achievement!"
                : `No ${selectedCategory} achievements available.`
              }
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

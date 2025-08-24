'use client'

import { format } from 'date-fns'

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

interface AchievementCardProps {
  achievement: Achievement
}

export default function AchievementCard({ achievement }: AchievementCardProps) {
  const progressPercentage = Math.min((achievement.progress / achievement.requirement) * 100, 100)
  
  const categoryColors = {
    streak: 'from-orange-400 to-red-500',
    strength: 'from-red-400 to-pink-500',
    consistency: 'from-green-400 to-blue-500',
    milestone: 'from-purple-400 to-indigo-500'
  }

  const categoryColor = categoryColors[achievement.category as keyof typeof categoryColors] || 'from-gray-400 to-gray-500'

  return (
    <div className={`relative overflow-hidden rounded-lg border-2 transition-all duration-300 ${
      achievement.isUnlocked 
        ? 'border-yellow-300 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-lg hover:shadow-xl' 
        : 'border-gray-200 bg-white hover:border-gray-300 shadow-sm hover:shadow-md'
    }`}>
      {/* Unlock Badge */}
      {achievement.isUnlocked && (
        <div className="absolute top-2 right-2 z-10">
          <div className="bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
            <span>✨</span>
            <span>UNLOCKED</span>
          </div>
        </div>
      )}

      {/* Background Pattern for Unlocked */}
      {achievement.isUnlocked && (
        <div className="absolute inset-0 opacity-10">
          <div className={`w-full h-full bg-gradient-to-br ${categoryColor}`} />
        </div>
      )}

      <div className="relative p-6">
        {/* Icon and Title */}
        <div className="flex items-start space-x-4 mb-4">
          <div className={`text-4xl p-3 rounded-full ${
            achievement.isUnlocked 
              ? 'bg-yellow-100 border-2 border-yellow-300' 
              : 'bg-gray-100 border-2 border-gray-200'
          }`}>
            {achievement.icon}
          </div>
          <div className="flex-1">
            <h3 className={`text-lg font-bold ${
              achievement.isUnlocked ? 'text-gray-900' : 'text-gray-600'
            }`}>
              {achievement.title}
            </h3>
            <p className={`text-sm ${
              achievement.isUnlocked ? 'text-gray-700' : 'text-gray-500'
            }`}>
              {achievement.description}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Progress</span>
            <span className="text-sm font-medium text-gray-600">
              {achievement.progress} / {achievement.requirement}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                achievement.isUnlocked 
                  ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                  : 'bg-gradient-to-r from-blue-400 to-blue-600'
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {progressPercentage.toFixed(0)}% complete
          </div>
        </div>

        {/* Points and Category */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              {achievement.category}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-sm font-bold text-blue-600">
              {achievement.points}
            </span>
            <span className="text-xs text-gray-500">pts</span>
          </div>
        </div>

        {/* Unlock Date */}
        {achievement.isUnlocked && achievement.unlockedAt && (
          <div className="mt-3 pt-3 border-t border-yellow-200">
            <div className="flex items-center space-x-2 text-xs text-gray-600">
              <span>🎉</span>
              <span>Unlocked on {format(new Date(achievement.unlockedAt), 'MMM dd, yyyy')}</span>
            </div>
          </div>
        )}

        {/* Locked Overlay */}
        {!achievement.isUnlocked && progressPercentage < 100 && (
          <div className="absolute inset-0 bg-gray-50 bg-opacity-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl mb-2">🔒</div>
              <div className="text-sm font-medium text-gray-600">
                {achievement.requirement - achievement.progress} more to unlock
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Glow Effect for Recently Unlocked */}
      {achievement.isUnlocked && achievement.unlockedAt && (
        <div className="absolute inset-0 rounded-lg">
          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-400 to-orange-500 opacity-20 animate-pulse" />
        </div>
      )}
    </div>
  )
}

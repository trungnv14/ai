'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'

export default function QuickActions() {
  const { data: session } = useSession()
  const isPremium = session?.user?.subscription !== 'FREE'

  const actions = [
    {
      title: 'Create New Workout',
      description: 'Generate a personalized workout plan',
      icon: '➕',
      href: '/',
      color: 'blue',
      available: true
    },
    {
      title: 'View Progress',
      description: 'Track your fitness journey',
      icon: '📈',
      href: '/dashboard?tab=progress',
      color: 'green',
      available: isPremium,
      premium: true
    },
    {
      title: 'Browse Workouts',
      description: 'See your workout history',
      icon: '📚',
      href: '/dashboard?tab=workouts',
      color: 'purple',
      available: true
    },
    {
      title: 'Nutrition Plan',
      description: 'Plan your meals and nutrition',
      icon: '🥗',
      href: '/nutrition',
      color: 'orange',
      available: isPremium,
      premium: true
    }
  ]

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((action, index) => (
          <ActionCard key={index} {...action} />
        ))}
      </div>
    </div>
  )
}

interface ActionCardProps {
  title: string
  description: string
  icon: string
  href: string
  color: string
  available: boolean
  premium?: boolean
}

function ActionCard({ title, description, icon, href, color, available, premium }: ActionCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
    green: 'bg-green-50 border-green-200 hover:bg-green-100',
    purple: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
    orange: 'bg-orange-50 border-orange-200 hover:bg-orange-100'
  }

  const iconColorClasses = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600'
  }

  if (!available) {
    return (
      <Link href="/pricing" className="block">
        <div className="relative p-4 border border-gray-200 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <span className="text-2xl text-gray-400">{icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-gray-500">{title}</h3>
              <p className="text-xs text-gray-400 mt-1">{description}</p>
            </div>
          </div>
          {premium && (
            <div className="absolute top-2 right-2">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                Premium
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gray-900 bg-opacity-10 rounded-lg flex items-center justify-center">
            <span className="text-sm font-medium text-gray-600 bg-white px-3 py-1 rounded-full shadow">
              Upgrade to unlock
            </span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link href={href} className="block">
      <div className={`p-4 border rounded-lg transition-colors cursor-pointer ${colorClasses[color as keyof typeof colorClasses]}`}>
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <span className={`text-2xl ${iconColorClasses[color as keyof typeof iconColorClasses]}`}>
              {icon}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900">{title}</h3>
            <p className="text-xs text-gray-600 mt-1">{description}</p>
          </div>
        </div>
      </div>
    </Link>
  )
}

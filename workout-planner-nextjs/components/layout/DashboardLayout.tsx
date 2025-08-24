'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: '🏠' },
    { name: 'Create Workout', href: '/', icon: '➕' },
    { name: 'My Workouts', href: '/dashboard?tab=workouts', icon: '💪' },
    { name: 'Progress', href: '/dashboard?tab=progress', icon: '📈' },
    { name: 'Achievements', href: '/achievements', icon: '🏆' },
    { name: 'Exercise Library', href: '/exercises', icon: '🎥' },
    { name: 'Nutrition', href: '/nutrition', icon: '🥗' },
    { name: 'Settings', href: '/settings', icon: '⚙️' },
  ]

  const userSubscription = session?.user?.subscription || 'FREE'
  const isPremium = userSubscription !== 'FREE'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="sr-only">Close sidebar</span>
                ✕
              </button>
            </div>
            <SidebarContent navigation={navigation} isPremium={isPremium} />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col bg-white shadow-lg">
          <SidebarContent navigation={navigation} isPremium={isPremium} />
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top navigation */}
        <div className="sticky top-0 z-10 bg-white shadow-sm border-b border-gray-200">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <span className="sr-only">Open sidebar</span>
              ☰
            </button>

            <div className="flex items-center space-x-4">
              {/* Subscription Badge */}
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                isPremium 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {userSubscription}
              </div>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <img
                  className="h-8 w-8 rounded-full"
                  src={session?.user?.image || '/default-avatar.png'}
                  alt={session?.user?.name || 'User'}
                />
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">
                    {session?.user?.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {session?.user?.email}
                  </p>
                </div>
                <button
                  onClick={() => signOut()}
                  className="text-gray-400 hover:text-gray-600"
                  title="Sign out"
                >
                  🚪
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

function SidebarContent({ navigation, isPremium }: { navigation: any[], isPremium: boolean }) {
  const router = useRouter()

  return (
    <div className="flex flex-1 flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-gray-200">
        <Link href="/" className="flex items-center space-x-2">
          <span className="text-2xl">💪</span>
          <span className="text-xl font-bold text-gray-900">AI Workout</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-4 py-4">
        {navigation.map((item) => {
          const isRestricted = (
            (item.name === 'Progress' && !isPremium) ||
            (item.name === 'Nutrition' && userSubscription !== 'PROFESSIONAL') ||
            (item.name === 'Exercise Library' && userSubscription !== 'PROFESSIONAL')
          )
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                isRestricted
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              }`}
              onClick={(e) => {
                if (isRestricted) {
                  e.preventDefault()
                  router.push('/pricing')
                }
              }}
            >
              <span className="mr-3">{item.icon}</span>
              {item.name}
              {isRestricted && (
                <span className="ml-auto text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                  Premium
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Upgrade CTA */}
      {!isPremium && (
        <div className="p-4 border-t border-gray-200">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
            <h3 className="text-sm font-medium">Upgrade to Premium</h3>
            <p className="text-xs text-blue-100 mt-1">
              Unlock progress tracking, analytics, and more!
            </p>
            <Link
              href="/pricing"
              className="mt-3 block w-full bg-white text-blue-600 text-center py-2 px-4 rounded-md text-sm font-medium hover:bg-gray-50"
            >
              Upgrade Now
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

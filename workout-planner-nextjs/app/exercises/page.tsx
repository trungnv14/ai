'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import ExerciseLibrary from '@/components/exercises/ExerciseLibrary'
import { Play, Search, Filter } from 'lucide-react'

export default function ExercisesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }

    // Check if user has access to exercise library
    const userSubscription = session.user?.subscription || 'FREE'
    if (userSubscription !== 'PROFESSIONAL') {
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

  const userSubscription = session.user?.subscription || 'FREE'
  if (userSubscription !== 'PROFESSIONAL') {
    return null
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">Exercise Library 🏋️‍♂️</h1>
          <p className="text-purple-100">
            Comprehensive video library with form analysis and detailed instructions
          </p>
        </div>

        {/* Exercise Library Component */}
        <ExerciseLibrary />
      </div>
    </DashboardLayout>
  )
}

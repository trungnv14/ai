import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getSubscriptionLimits } from '@/lib/stripe'

// GET /api/progress - Get user's progress data
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user has access to progress tracking
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscription: true }
    })

    const limits = getSubscriptionLimits(user?.subscription || 'FREE')
    
    if (!limits.progressTracking) {
      return NextResponse.json(
        { error: 'Progress tracking requires Premium subscription' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || 'month' // week, month, year

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    
    switch (range) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7)
        break
      case 'year':
        startDate.setFullYear(endDate.getFullYear() - 1)
        break
      default: // month
        startDate.setMonth(endDate.getMonth() - 1)
    }

    // Get progress data
    const [progressData, workoutStats, achievements] = await Promise.all([
      // Progress entries
      prisma.progress.findMany({
        where: {
          userId: session.user.id,
          date: { gte: startDate, lte: endDate }
        },
        orderBy: { date: 'asc' }
      }),
      
      // Workout statistics
      prisma.workout.aggregate({
        where: {
          userId: session.user.id,
          isCompleted: true,
          completedAt: { gte: startDate, lte: endDate }
        },
        _count: { id: true },
        _sum: { duration: true, calories: true },
        _avg: { rating: true }
      }),
      
      // User achievements
      prisma.userAchievement.count({
        where: { userId: session.user.id }
      })
    ])

    // Calculate weekly progress for charts
    const weeklyProgress = []
    const currentDate = new Date(startDate)
    
    while (currentDate <= endDate) {
      const weekStart = new Date(currentDate)
      const weekEnd = new Date(currentDate)
      weekEnd.setDate(weekEnd.getDate() + 6)
      
      const weekWorkouts = await prisma.workout.count({
        where: {
          userId: session.user.id,
          isCompleted: true,
          completedAt: { gte: weekStart, lte: weekEnd }
        }
      })
      
      weeklyProgress.push(weekWorkouts)
      currentDate.setDate(currentDate.getDate() + 7)
    }

    // Calculate current streak
    const currentStreak = await calculateCurrentStreak(session.user.id)
    
    // Calculate longest streak
    const longestStreak = await calculateLongestStreak(session.user.id)

    // Body measurements trend (if available)
    const latestProgress = progressData[progressData.length - 1]
    const firstProgress = progressData[0]
    
    const bodyComposition = {
      current: {
        weight: latestProgress?.weight || null,
        bodyFat: latestProgress?.bodyFat || null,
        muscle: latestProgress?.muscle || null
      },
      change: {
        weight: latestProgress?.weight && firstProgress?.weight 
          ? latestProgress.weight - firstProgress.weight : null,
        bodyFat: latestProgress?.bodyFat && firstProgress?.bodyFat 
          ? latestProgress.bodyFat - firstProgress.bodyFat : null,
        muscle: latestProgress?.muscle && firstProgress?.muscle 
          ? latestProgress.muscle - firstProgress.muscle : null
      }
    }

    return NextResponse.json({
      workoutsCompleted: workoutStats._count.id || 0,
      totalWorkouts: await prisma.workout.count({ where: { userId: session.user.id } }),
      totalTime: workoutStats._sum.duration || 0,
      totalCalories: workoutStats._sum.calories || 0,
      averageRating: workoutStats._avg.rating || 0,
      weeklyProgress,
      currentStreak,
      longestStreak,
      achievementsUnlocked: achievements,
      bodyComposition,
      progressEntries: progressData
    })
  } catch (error) {
    console.error('Get progress error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/progress - Add new progress entry
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check subscription access
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscription: true }
    })

    const limits = getSubscriptionLimits(user?.subscription || 'FREE')
    
    if (!limits.progressTracking) {
      return NextResponse.json(
        { error: 'Progress tracking requires Premium subscription' },
        { status: 403 }
      )
    }

    const { weight, bodyFat, muscle, measurements, photos, notes } = await request.json()

    const progress = await prisma.progress.create({
      data: {
        userId: session.user.id,
        weight: weight ? parseFloat(weight) : null,
        bodyFat: bodyFat ? parseFloat(bodyFat) : null,
        muscle: muscle ? parseFloat(muscle) : null,
        measurements: measurements ? JSON.stringify(measurements) : null,
        photos: photos ? JSON.stringify(photos) : null,
        notes
      }
    })

    return NextResponse.json(progress)
  } catch (error) {
    console.error('Add progress error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Helper functions
async function calculateCurrentStreak(userId: string): Promise<number> {
  const workouts = await prisma.workout.findMany({
    where: { userId, isCompleted: true },
    orderBy: { completedAt: 'desc' },
    select: { completedAt: true }
  })

  if (workouts.length === 0) return 0

  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)

  for (const workout of workouts) {
    if (!workout.completedAt) continue

    const workoutDate = new Date(workout.completedAt)
    workoutDate.setHours(0, 0, 0, 0)

    const diffDays = Math.floor((currentDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === streak) {
      streak++
      currentDate.setDate(currentDate.getDate() - 1)
    } else if (diffDays > streak) {
      break
    }
  }

  return streak
}

async function calculateLongestStreak(userId: string): Promise<number> {
  const workouts = await prisma.workout.findMany({
    where: { userId, isCompleted: true },
    orderBy: { completedAt: 'asc' },
    select: { completedAt: true }
  })

  if (workouts.length === 0) return 0

  let longestStreak = 0
  let currentStreak = 1
  let previousDate = workouts[0].completedAt

  for (let i = 1; i < workouts.length; i++) {
    const currentDate = workouts[i].completedAt
    if (!currentDate || !previousDate) continue

    const diffDays = Math.floor(
      (new Date(currentDate).getTime() - new Date(previousDate).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (diffDays === 1) {
      currentStreak++
    } else {
      longestStreak = Math.max(longestStreak, currentStreak)
      currentStreak = 1
    }

    previousDate = currentDate
  }

  return Math.max(longestStreak, currentStreak)
}

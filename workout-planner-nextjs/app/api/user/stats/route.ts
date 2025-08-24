import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/user/stats - Get user statistics
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user achievements for points calculation
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId: session.user.id },
      include: { achievement: true }
    })

    // Calculate total points
    const totalPoints = userAchievements.reduce((sum, ua) => sum + ua.achievement.points, 0)

    // Calculate level (every 1000 points = 1 level)
    const level = Math.floor(totalPoints / 1000) + 1

    // Get workout statistics
    const [workoutsCompleted, totalProgress] = await Promise.all([
      prisma.workout.count({
        where: { userId: session.user.id, isCompleted: true }
      }),
      prisma.progress.aggregate({
        where: { userId: session.user.id },
        _sum: { totalTime: true }
      })
    ])

    // Calculate streaks
    const [currentStreak, longestStreak] = await Promise.all([
      calculateCurrentStreak(session.user.id),
      calculateLongestStreak(session.user.id)
    ])

    const stats = {
      level,
      totalPoints,
      currentStreak,
      longestStreak,
      workoutsCompleted,
      totalTimeExercised: totalProgress._sum.totalTime || 0
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Get user stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Helper function to calculate current streak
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

// Helper function to calculate longest streak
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

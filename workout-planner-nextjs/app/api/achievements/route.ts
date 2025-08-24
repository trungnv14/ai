import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/achievements - Get all achievements with user progress
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get all achievements
    const allAchievements = await prisma.achievement.findMany({
      orderBy: [
        { category: 'asc' },
        { requirement: 'asc' }
      ]
    })

    // Get user's unlocked achievements
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId: session.user.id },
      include: { achievement: true }
    })

    // Get user stats for progress calculation
    const [totalWorkouts, currentStreak] = await Promise.all([
      prisma.workout.count({
        where: { userId: session.user.id, isCompleted: true }
      }),
      calculateCurrentStreak(session.user.id)
    ])

    // Map achievements with user progress
    const achievementsWithProgress = allAchievements.map(achievement => {
      const userAchievement = userAchievements.find(ua => ua.achievementId === achievement.id)
      
      let progress = 0
      
      // Calculate progress based on achievement type
      switch (achievement.category) {
        case 'streak':
          progress = currentStreak
          break
        case 'consistency':
        case 'milestone':
          progress = totalWorkouts
          break
        case 'strength':
          // For now, just use total workouts as a proxy
          progress = totalWorkouts
          break
        default:
          progress = userAchievement?.progress || 0
      }

      return {
        id: achievement.id,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        category: achievement.category,
        requirement: achievement.requirement,
        points: achievement.points,
        progress: Math.min(progress, achievement.requirement),
        isUnlocked: !!userAchievement,
        unlockedAt: userAchievement?.unlockedAt
      }
    })

    return NextResponse.json({
      achievements: achievementsWithProgress
    })
  } catch (error) {
    console.error('Get achievements error:', error)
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

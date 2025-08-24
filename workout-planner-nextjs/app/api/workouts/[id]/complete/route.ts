import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/workouts/[id]/complete - Mark workout as completed
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { rating, notes, actualDuration } = await request.json()

    // Validate rating
    if (rating && (rating < 1 || rating > 5)) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      )
    }

    // Update workout as completed
    const workout = await prisma.workout.updateMany({
      where: {
        id: params.id,
        userId: session.user.id
      },
      data: {
        isCompleted: true,
        completedAt: new Date(),
        rating: rating || null,
        notes: notes || null,
        ...(actualDuration && { duration: actualDuration })
      }
    })

    if (workout.count === 0) {
      return NextResponse.json(
        { error: 'Workout not found' },
        { status: 404 }
      )
    }

    // Update user progress
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const existingProgress = await prisma.progress.findFirst({
      where: {
        userId: session.user.id,
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        }
      }
    })

    if (existingProgress) {
      // Update existing progress
      await prisma.progress.update({
        where: { id: existingProgress.id },
        data: {
          workoutCount: { increment: 1 },
          totalTime: { increment: actualDuration || 45 }
        }
      })
    } else {
      // Create new progress entry
      await prisma.progress.create({
        data: {
          userId: session.user.id,
          date: today,
          workoutCount: 1,
          totalTime: actualDuration || 45
        }
      })
    }

    // Check for achievements
    await checkAndUnlockAchievements(session.user.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Complete workout error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Helper function to check and unlock achievements
async function checkAndUnlockAchievements(userId: string) {
  try {
    // Get user's workout stats
    const totalWorkouts = await prisma.workout.count({
      where: { userId, isCompleted: true }
    })

    // Get current streak
    const currentStreak = await calculateCurrentStreak(userId)

    // Define achievements to check
    const achievementsToCheck = [
      { id: 'first-workout', requirement: 1, category: 'milestone' },
      { id: 'workout-streak-7', requirement: 7, category: 'streak' },
      { id: 'workout-streak-30', requirement: 30, category: 'streak' },
      { id: 'total-workouts-10', requirement: 10, category: 'consistency' },
      { id: 'total-workouts-50', requirement: 50, category: 'consistency' },
      { id: 'total-workouts-100', requirement: 100, category: 'consistency' }
    ]

    for (const achievement of achievementsToCheck) {
      const value = achievement.category === 'streak' ? currentStreak : totalWorkouts
      
      if (value >= achievement.requirement) {
        // Check if user already has this achievement
        const existingAchievement = await prisma.userAchievement.findFirst({
          where: {
            userId,
            achievement: { id: achievement.id }
          }
        })

        if (!existingAchievement) {
          // Unlock achievement
          const dbAchievement = await prisma.achievement.findFirst({
            where: { id: achievement.id }
          })

          if (dbAchievement) {
            await prisma.userAchievement.create({
              data: {
                userId,
                achievementId: dbAchievement.id,
                progress: value
              }
            })
          }
        }
      }
    }
  } catch (error) {
    console.error('Achievement check error:', error)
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

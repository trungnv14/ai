import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateNutritionPlan } from '@/lib/nutrition-ai'
import { getSubscriptionLimits } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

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
    
    if (!limits.nutritionPlanning) {
      return NextResponse.json(
        { error: 'Nutrition planning requires Professional subscription' },
        { status: 403 }
      )
    }

    const { goals, workoutContext } = await request.json()

    // Validate input
    if (!goals || !goals.weight || !goals.height || !goals.age) {
      return NextResponse.json(
        { error: 'Missing required nutrition goals' },
        { status: 400 }
      )
    }

    // Get user's recent workouts for context
    const recentWorkouts = await prisma.workout.findMany({
      where: { 
        userId: session.user.id,
        isCompleted: true
      },
      orderBy: { completedAt: 'desc' },
      take: 5,
      select: {
        bodyParts: true,
        level: true,
        duration: true
      }
    })

    // Generate nutrition plan using AI
    const nutritionPlan = await generateNutritionPlan(goals, recentWorkouts)

    return NextResponse.json(nutritionPlan)
  } catch (error) {
    console.error('Generate nutrition plan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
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

    const { title, calories, protein, carbs, fat, meals } = await request.json()

    // Validate input
    if (!title || !calories || !protein || !carbs || !fat || !meals) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Deactivate all existing plans for this user
    await prisma.nutritionPlan.updateMany({
      where: { userId: session.user.id },
      data: { isActive: false }
    })

    // Create new nutrition plan
    const nutritionPlan = await prisma.nutritionPlan.create({
      data: {
        userId: session.user.id,
        title,
        calories,
        protein,
        carbs,
        fat,
        meals: JSON.stringify(meals),
        isActive: true
      }
    })

    return NextResponse.json({ 
      success: true, 
      planId: nutritionPlan.id 
    })
  } catch (error) {
    console.error('Save nutrition plan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

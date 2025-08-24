import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/nutrition/plans/[id]/activate - Activate nutrition plan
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

    // Check if plan exists and belongs to user
    const plan = await prisma.nutritionPlan.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!plan) {
      return NextResponse.json(
        { error: 'Nutrition plan not found' },
        { status: 404 }
      )
    }

    // Deactivate all plans for this user
    await prisma.nutritionPlan.updateMany({
      where: { userId: session.user.id },
      data: { isActive: false }
    })

    // Activate the selected plan
    await prisma.nutritionPlan.update({
      where: { id: params.id },
      data: { isActive: true }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Activate nutrition plan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

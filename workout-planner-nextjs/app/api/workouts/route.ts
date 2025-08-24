import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/workouts - Get user's workouts
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const filter = searchParams.get('filter') || 'all'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    let whereClause: any = { userId: session.user.id }

    if (filter === 'completed') {
      whereClause.isCompleted = true
    } else if (filter === 'pending') {
      whereClause.isCompleted = false
    }

    const [workouts, total] = await Promise.all([
      prisma.workout.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          bodyParts: true,
          days: true,
          level: true,
          isCompleted: true,
          completedAt: true,
          rating: true,
          notes: true,
          duration: true,
          calories: true,
          difficulty: true,
          createdAt: true
        }
      }),
      prisma.workout.count({ where: whereClause })
    ])

    // Parse bodyParts JSON
    const workoutsWithParsedData = workouts.map(workout => ({
      ...workout,
      bodyParts: JSON.parse(workout.bodyParts)
    }))

    return NextResponse.json({
      workouts: workoutsWithParsedData,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Get workouts error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/workouts - Delete multiple workouts
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { workoutIds } = await request.json()

    if (!workoutIds || !Array.isArray(workoutIds)) {
      return NextResponse.json(
        { error: 'Invalid workout IDs' },
        { status: 400 }
      )
    }

    await prisma.workout.deleteMany({
      where: {
        id: { in: workoutIds },
        userId: session.user.id // Ensure user can only delete their own workouts
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete workouts error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

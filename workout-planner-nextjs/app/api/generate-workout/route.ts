import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateWorkoutPlan, WorkoutRequest } from '@/lib/groq';
import { prisma } from '@/lib/prisma';
import { getSubscriptionLimits } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body: WorkoutRequest = await request.json();

    // Validate input
    if (!body.bodyParts || !Array.isArray(body.bodyParts) || body.bodyParts.length === 0) {
      return NextResponse.json(
        { error: 'Vui lòng chọn ít nhất một bộ phận cơ thể' },
        { status: 400 }
      );
    }

    if (!body.days || !body.level) {
      return NextResponse.json(
        { error: 'Vui lòng điền đầy đủ thông tin' },
        { status: 400 }
      );
    }

    // Check subscription limits for authenticated users
    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { subscription: true }
      });

      const limits = getSubscriptionLimits(user?.subscription || 'FREE');

      if (limits.workoutsPerMonth > 0) {
        // Check monthly workout count
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const workoutCount = await prisma.workout.count({
          where: {
            userId: session.user.id,
            createdAt: { gte: startOfMonth }
          }
        });

        if (workoutCount >= limits.workoutsPerMonth) {
          return NextResponse.json(
            { error: 'Bạn đã đạt giới hạn workout trong tháng. Vui lòng nâng cấp gói Premium!' },
            { status: 403 }
          );
        }
      }
    }

    // Generate workout plan
    const workoutPlan = await generateWorkoutPlan(body);

    // Save workout to database if user is authenticated
    if (session?.user?.id) {
      const workout = await prisma.workout.create({
        data: {
          userId: session.user.id,
          title: `${body.bodyParts.join(', ')} - ${body.days} ngày`,
          bodyParts: JSON.stringify(body.bodyParts),
          days: body.days,
          level: body.level,
          content: workoutPlan,
          // Calculate estimated values
          duration: parseInt(body.days) * 45, // 45 min per day
          calories: parseInt(body.days) * 300, // 300 cal per session
          difficulty: body.level === 'Beginner' ? 3 : body.level === 'Intermediate' ? 6 : 9
        }
      });

      return NextResponse.json({
        success: true,
        workoutPlan,
        workoutId: workout.id,
        request: body
      });
    }

    return NextResponse.json({
      success: true,
      workoutPlan,
      request: body
    });

  } catch (error) {
    console.error('API Error:', error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Lỗi server không xác định',
        success: false
      },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'Workout Planner API',
    timestamp: new Date().toISOString()
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { generateWorkoutPlan, WorkoutRequest } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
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

    // Generate workout plan
    const workoutPlan = await generateWorkoutPlan(body);
    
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

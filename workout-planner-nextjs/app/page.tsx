'use client';

import { useState } from 'react';
import { useSession, signIn } from 'next-auth/react';
import Link from 'next/link';
import WorkoutForm from '@/components/WorkoutForm';
import WorkoutResult from '@/components/WorkoutResult';
import { Sparkles, Heart, Zap } from 'lucide-react';

interface WorkoutData {
  workoutPlan: string;
  workoutId?: string;
  request: any;
}

export default function Home() {
  const { data: session, status } = useSession();
  const [workoutData, setWorkoutData] = useState<WorkoutData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleWorkoutGenerated = (data: WorkoutData) => {
    setWorkoutData(data);
  };

  const handleNewWorkout = () => {
    setWorkoutData(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl">💪</span>
            <span className="text-xl font-bold text-gray-900">AI Workout</span>
          </Link>

          <div className="flex items-center space-x-4">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Dashboard
                </Link>
                <div className="flex items-center space-x-2">
                  <img
                    src={session.user?.image || '/default-avatar.png'}
                    alt={session.user?.name || 'User'}
                    className="w-8 h-8 rounded-full"
                  />
                  <span className="text-sm text-gray-700">{session.user?.name}</span>
                </div>
              </>
            ) : (
              <button
                onClick={() => signIn('google')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="fitness-hero relative h-64 flex items-center justify-center">
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Hello, Fitness Enthusiast! 💪
          </h1>
          <h2 className="text-xl md:text-2xl mb-4 bg-blue-600 bg-opacity-80 rounded-lg px-4 py-2 inline-block">
            Let AI create a custom workout plan for you!
          </h2>
          <div className="flex items-center justify-center gap-2 text-sm bg-green-600 bg-opacity-80 rounded-full px-3 py-1 inline-block">
            <Sparkles className="w-4 h-4" />
            <span>Powered by Groq AI - Fast & Free</span>
          </div>

          {session && (
            <div className="mt-4 inline-flex items-center px-4 py-2 bg-green-100 bg-opacity-90 text-green-800 rounded-full text-sm">
              ✅ Signed in as {session.user?.name}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {!workoutData ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Form */}
              <div>
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    Tạo Kế Hoạch Tập Luyện
                  </h3>
                  <p className="text-gray-600">
                    Điền thông tin bên dưới để AI tạo kế hoạch tập luyện phù hợp với bạn
                  </p>
                </div>
                <WorkoutForm
                  onWorkoutGenerated={handleWorkoutGenerated}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                />
              </div>

              {/* Right Column - Info */}
              <div>
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    Kế Hoạch Của Bạn
                  </h3>
                  <p className="text-gray-600">
                    Kế hoạch tập luyện được tạo bởi AI sẽ hiển thị ở đây
                  </p>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-lg border border-gray-200">
                  <div className="text-center text-gray-500">
                    <div className="text-6xl mb-4">🏋️‍♂️</div>
                    <p>Điền form bên trái để bắt đầu tạo workout plan!</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <WorkoutResult
              workoutData={workoutData}
              onNewWorkout={handleNewWorkout}
            />
          )}
        </div>

        {/* Features Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-white rounded-lg shadow-lg">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <Zap className="w-8 h-8 text-blue-600" />
            </div>
            <h4 className="text-xl font-semibold mb-2">Nhanh chóng</h4>
            <p className="text-gray-600">
              Tạo kế hoạch tập luyện chỉ trong vài giây với công nghệ AI tiên tiến
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow-lg">
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="text-xl font-semibold mb-2">Cá nhân hóa</h4>
            <p className="text-gray-600">
              Kế hoạch được tùy chỉnh theo trình độ và mục tiêu của riêng bạn
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow-lg">
            <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-purple-600" />
            </div>
            <h4 className="text-xl font-semibold mb-2">Miễn phí</h4>
            <p className="text-gray-600">
              Hoàn toàn miễn phí với công nghệ Groq AI mạnh mẽ
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 border-t border-gray-200 pt-8">
          <p className="mb-2">
            © 2024 AI Workout Planner - Powered by Groq AI
          </p>
          <p className="text-sm">
            Luôn tham khảo ý kiến bác sĩ trước khi bắt đầu chương trình tập luyện mới
          </p>
        </footer>
      </div>
    </div>
  );
}

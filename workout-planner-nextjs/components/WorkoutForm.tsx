'use client';

import { useState } from 'react';
import { Dumbbell, Clock, Target } from 'lucide-react';
import toast from 'react-hot-toast';

interface WorkoutData {
  workoutPlan: string;
  workoutId?: string;
  request: any;
}

interface WorkoutFormProps {
  onWorkoutGenerated: (data: WorkoutData) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const BODY_PARTS = [
  { id: 'Arms', label: 'Tay', icon: '💪' },
  { id: 'Legs', label: 'Chân', icon: '🦵' },
  { id: 'Back', label: 'Lưng', icon: '🏋️' },
  { id: 'Shoulders', label: 'Vai', icon: '🤸' },
  { id: 'Chest', label: 'Ngực', icon: '💯' },
  { id: 'Abs', label: 'Bụng', icon: '🔥' },
];

const DAYS_OPTIONS = ['1', '3', '5', '7'];
const LEVEL_OPTIONS = [
  { value: 'Beginner', label: 'Người mới bắt đầu', color: 'bg-green-500' },
  { value: 'Intermediate', label: 'Trung bình', color: 'bg-yellow-500' },
  { value: 'Expert', label: 'Chuyên nghiệp', color: 'bg-red-500' },
];

export default function WorkoutForm({ onWorkoutGenerated, isLoading, setIsLoading }: WorkoutFormProps) {
  const [selectedBodyParts, setSelectedBodyParts] = useState<string[]>([]);
  const [selectedDays, setSelectedDays] = useState<string>('3');
  const [selectedLevel, setSelectedLevel] = useState<string>('Beginner');

  const handleBodyPartToggle = (bodyPart: string) => {
    setSelectedBodyParts(prev => 
      prev.includes(bodyPart)
        ? prev.filter(part => part !== bodyPart)
        : [...prev, bodyPart]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedBodyParts.length === 0) {
      toast.error('Vui lòng chọn ít nhất một bộ phận cơ thể!');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/generate-workout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bodyParts: selectedBodyParts,
          days: selectedDays,
          level: selectedLevel,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Lỗi khi tạo kế hoạch tập luyện');
      }

      onWorkoutGenerated({
        workoutPlan: data.workoutPlan,
        workoutId: data.workoutId,
        request: data.request
      });
      toast.success('Kế hoạch tập luyện đã được tạo thành công!');
      
    } catch (error) {
      console.error('Error:', error);
      toast.error(error instanceof Error ? error.message : 'Có lỗi xảy ra');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Body Parts Selection */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Dumbbell className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-800">Chọn bộ phận cơ thể</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {BODY_PARTS.map((part) => (
              <label
                key={part.id}
                className={`
                  flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all
                  ${selectedBodyParts.includes(part.id)
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <input
                  type="checkbox"
                  className="hidden"
                  checked={selectedBodyParts.includes(part.id)}
                  onChange={() => handleBodyPartToggle(part.id)}
                />
                <span className="text-xl">{part.icon}</span>
                <span className="font-medium">{part.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Days Selection */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-800">Số ngày tập trong tuần</h3>
          </div>
          <div className="flex gap-3">
            {DAYS_OPTIONS.map((days) => (
              <label
                key={days}
                className={`
                  flex items-center justify-center w-12 h-12 rounded-lg border-2 cursor-pointer transition-all
                  ${selectedDays === days
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <input
                  type="radio"
                  name="days"
                  value={days}
                  className="hidden"
                  checked={selectedDays === days}
                  onChange={(e) => setSelectedDays(e.target.value)}
                />
                <span className="font-bold">{days}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Level Selection */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-800">Trình độ của bạn</h3>
          </div>
          <div className="space-y-2">
            {LEVEL_OPTIONS.map((level) => (
              <label
                key={level.value}
                className={`
                  flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all
                  ${selectedLevel === level.value
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <input
                  type="radio"
                  name="level"
                  value={level.value}
                  className="hidden"
                  checked={selectedLevel === level.value}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                />
                <div className={`w-4 h-4 rounded-full ${level.color}`}></div>
                <span className="font-medium">{level.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`
            w-full py-4 px-6 rounded-lg font-semibold text-white transition-all
            ${isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:transform active:scale-95'
            }
          `}
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Đang tạo kế hoạch...</span>
            </div>
          ) : (
            'Tạo Kế Hoạch Tập Luyện'
          )}
        </button>
      </form>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { Download, Copy, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface WorkoutData {
  workoutPlan: string;
  workoutId?: string;
  request: any;
}

interface WorkoutResultProps {
  workoutData: WorkoutData;
  onNewWorkout: () => void;
}

export default function WorkoutResult({ workoutData, onNewWorkout }: WorkoutResultProps) {
  const { workoutPlan, workoutId, request } = workoutData;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(workoutPlan);
      setCopied(true);
      toast.success('Đã sao chép kế hoạch tập luyện!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Không thể sao chép. Vui lòng thử lại.');
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([workoutPlan], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `workout-plan-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Đã tải xuống kế hoạch tập luyện!');
  };

  if (!workoutPlan) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">💪</span>
          </div>
          <p className="text-lg font-medium">Kế hoạch tập luyện sẽ hiển thị ở đây</p>
          <p className="text-sm mt-2">Điền thông tin bên trái và nhấn "Tạo Kế Hoạch Tập Luyện"</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          Kế Hoạch Tập Luyện Của Bạn
        </h3>
        <div className="flex gap-2">
          <button
            onClick={onNewWorkout}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            ➕ New Workout
          </button>
          <button
            onClick={handleCopy}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
              ${copied 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Sao chép
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-all"
          >
            <Download className="w-4 h-4" />
            Tải xuống
          </button>
        </div>
      </div>

      {/* Workout Summary */}
      {request && (
        <div className="px-6 py-4 bg-gray-50 border-b">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-600">Body Parts:</span>
              <span className="text-gray-800">{request.bodyParts?.join(', ')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-600">Days:</span>
              <span className="text-gray-800">{request.days} days</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-600">Level:</span>
              <span className="text-gray-800">{request.level}</span>
            </div>
          </div>
          {workoutId && (
            <div className="mt-2 text-xs text-gray-500">
              Workout ID: {workoutId} • Saved to your account
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
          <pre className="workout-result text-sm text-gray-800 whitespace-pre-wrap font-mono leading-relaxed">
            {workoutPlan}
          </pre>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 pb-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm text-blue-800">
            <strong>💡 Lưu ý:</strong> Hãy khởi động kỹ trước khi tập và nghỉ ngơi đầy đủ giữa các buổi tập. 
            Nếu cảm thấy đau hoặc khó chịu, hãy dừng lại và tham khảo ý kiến chuyên gia.
          </p>
        </div>
      </div>
    </div>
  );
}

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Calendar, TrendingUp, Target, Award, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

interface ProgressData {
  workoutsCompleted: number
  totalWorkouts: number
  totalTime: number
  totalCalories: number
  averageRating: number
  weeklyProgress: number[]
  currentStreak: number
  longestStreak: number
  achievementsUnlocked: number
  bodyComposition: {
    current: {
      weight?: number
      bodyFat?: number
      muscle?: number
    }
    change: {
      weight?: number
      bodyFat?: number
      muscle?: number
    }
  }
  progressEntries: any[]
}

export default function ProgressDashboard() {
  const { data: session } = useSession()
  const [progressData, setProgressData] = useState<ProgressData | null>(null)
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')
  const [loading, setLoading] = useState(true)
  const [showAddProgress, setShowAddProgress] = useState(false)

  useEffect(() => {
    if (session?.user?.id) {
      fetchProgressData()
    }
  }, [session, timeRange])

  const fetchProgressData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/progress?range=${timeRange}`)
      
      if (response.ok) {
        const data = await response.json()
        setProgressData(data)
      } else if (response.status === 403) {
        toast.error('Progress tracking requires Premium subscription')
      } else {
        toast.error('Failed to fetch progress data')
      }
    } catch (error) {
      console.error('Progress fetch error:', error)
      toast.error('Error loading progress data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg p-6 shadow-sm animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  if (!progressData) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Progress Tracking Unavailable</h3>
        <p className="text-gray-500 mb-4">
          Upgrade to Premium to unlock detailed progress tracking and analytics.
        </p>
        <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Upgrade to Premium
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Progress Dashboard</h2>
        <div className="flex space-x-2">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {['week', 'month', 'year'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range as any)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAddProgress(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Progress</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon={<Target className="w-6 h-6" />}
          title="Workouts Completed"
          value={progressData.workoutsCompleted}
          subtitle={`of ${progressData.totalWorkouts} total`}
          color="blue"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Current Streak"
          value={progressData.currentStreak}
          subtitle="days"
          color="green"
        />
        <StatCard
          icon={<Award className="w-6 h-6" />}
          title="Longest Streak"
          value={progressData.longestStreak}
          subtitle="days"
          color="purple"
        />
        <StatCard
          icon={<Calendar className="w-6 h-6" />}
          title="Total Time"
          value={Math.round(progressData.totalTime / 60)}
          subtitle="hours"
          color="orange"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProgressChart data={progressData.weeklyProgress} />
        <WorkoutStatsChart data={progressData} />
      </div>

      {/* Body Composition */}
      {progressData.bodyComposition.current.weight && (
        <BodyCompositionCard data={progressData.bodyComposition} />
      )}

      {/* Add Progress Modal */}
      {showAddProgress && (
        <AddProgressModal
          onClose={() => setShowAddProgress(false)}
          onSuccess={() => {
            setShowAddProgress(false)
            fetchProgressData()
          }}
        />
      )}
    </div>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  title: string
  value: number
  subtitle: string
  color: string
}

function StatCard({ icon, title, value, subtitle, color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200'
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

function ProgressChart({ data }: { data: number[] }) {
  const chartData = {
    labels: data.map((_, index) => `Week ${index + 1}`),
    datasets: [
      {
        label: 'Workouts Completed',
        data: data,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Weekly Progress',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <Line data={chartData} options={options} />
    </div>
  )
}

function WorkoutStatsChart({ data }: { data: ProgressData }) {
  const chartData = {
    labels: ['Completed', 'Remaining'],
    datasets: [
      {
        data: [data.workoutsCompleted, data.totalWorkouts - data.workoutsCompleted],
        backgroundColor: ['#10B981', '#E5E7EB'],
        borderWidth: 0,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: 'Workout Completion',
      },
    },
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <Doughnut data={chartData} options={options} />
    </div>
  )
}

function BodyCompositionCard({ data }: { data: any }) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Body Composition</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.current.weight && (
          <div className="text-center">
            <p className="text-sm text-gray-600">Weight</p>
            <p className="text-2xl font-bold text-gray-900">{data.current.weight} kg</p>
            {data.change.weight && (
              <p className={`text-sm ${data.change.weight >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {data.change.weight >= 0 ? '+' : ''}{data.change.weight} kg
              </p>
            )}
          </div>
        )}
        {data.current.bodyFat && (
          <div className="text-center">
            <p className="text-sm text-gray-600">Body Fat</p>
            <p className="text-2xl font-bold text-gray-900">{data.current.bodyFat}%</p>
            {data.change.bodyFat && (
              <p className={`text-sm ${data.change.bodyFat <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {data.change.bodyFat >= 0 ? '+' : ''}{data.change.bodyFat}%
              </p>
            )}
          </div>
        )}
        {data.current.muscle && (
          <div className="text-center">
            <p className="text-sm text-gray-600">Muscle Mass</p>
            <p className="text-2xl font-bold text-gray-900">{data.current.muscle} kg</p>
            {data.change.muscle && (
              <p className={`text-sm ${data.change.muscle >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {data.change.muscle >= 0 ? '+' : ''}{data.change.muscle} kg
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function AddProgressModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    weight: '',
    bodyFat: '',
    muscle: '',
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        toast.success('Progress added successfully!')
        onSuccess()
      } else {
        const data = await response.json()
        toast.error(data.error || 'Failed to add progress')
      }
    } catch (error) {
      toast.error('Error adding progress')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold mb-4">Add Progress Entry</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Body Fat (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.bodyFat}
              onChange={(e) => setFormData({ ...formData, bodyFat: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Muscle Mass (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.muscle}
              onChange={(e) => setFormData({ ...formData, muscle: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="How are you feeling? Any observations?"
            />
          </div>

          <div className="flex space-x-3 mt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add Progress'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

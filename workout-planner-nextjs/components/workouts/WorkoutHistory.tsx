'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { format } from 'date-fns'
import { Play, Edit, Trash2, Star, Calendar, Clock, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

interface WorkoutHistoryItem {
  id: string
  title: string
  bodyParts: string[]
  days: string
  level: string
  isCompleted: boolean
  completedAt?: Date
  rating?: number
  notes?: string
  duration?: number
  calories?: number
  difficulty?: number
  createdAt: Date
}

interface WorkoutHistoryResponse {
  workouts: WorkoutHistoryItem[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export default function WorkoutHistory() {
  const { data: session } = useSession()
  const [workouts, setWorkouts] = useState<WorkoutHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)

  useEffect(() => {
    if (session?.user?.id) {
      fetchWorkouts()
    }
  }, [session, filter, page])

  const fetchWorkouts = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/workouts?filter=${filter}&page=${page}&limit=10`)
      
      if (response.ok) {
        const data: WorkoutHistoryResponse = await response.json()
        setWorkouts(data.workouts)
        setPagination(data.pagination)
      } else {
        toast.error('Failed to fetch workouts')
      }
    } catch (error) {
      console.error('Fetch workouts error:', error)
      toast.error('Error loading workouts')
    } finally {
      setLoading(false)
    }
  }

  const handleCompleteWorkout = async (workoutId: string, rating: number, notes?: string) => {
    try {
      const response = await fetch(`/api/workouts/${workoutId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, notes })
      })

      if (response.ok) {
        toast.success('Workout completed! 🎉')
        fetchWorkouts()
      } else {
        const data = await response.json()
        toast.error(data.error || 'Failed to complete workout')
      }
    } catch (error) {
      toast.error('Error completing workout')
    }
  }

  const handleDeleteWorkout = async (workoutId: string) => {
    if (!confirm('Are you sure you want to delete this workout?')) return

    try {
      const response = await fetch(`/api/workouts/${workoutId}`, { 
        method: 'DELETE' 
      })

      if (response.ok) {
        toast.success('Workout deleted')
        fetchWorkouts()
      } else {
        toast.error('Failed to delete workout')
      }
    } catch (error) {
      toast.error('Error deleting workout')
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg p-6 shadow-sm animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { key: 'all', label: 'All Workouts', count: pagination?.total || 0 },
          { key: 'completed', label: 'Completed', count: workouts.filter(w => w.isCompleted).length },
          { key: 'pending', label: 'Pending', count: workouts.filter(w => !w.isCompleted).length }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setFilter(tab.key as any)
              setPage(1)
            }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-2 ${
              filter === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{tab.label}</span>
            <span className="bg-gray-200 text-gray-600 px-2 py-1 rounded-full text-xs">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Workout List */}
      <div className="space-y-4">
        {workouts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏋️‍♂️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No workouts found</h3>
            <p className="text-gray-500">
              {filter === 'all' 
                ? "You haven't created any workouts yet. Start by creating your first workout!"
                : `No ${filter} workouts found.`
              }
            </p>
          </div>
        ) : (
          workouts.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onComplete={handleCompleteWorkout}
              onDelete={handleDeleteWorkout}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          
          <span className="px-3 py-2 text-sm text-gray-700">
            Page {page} of {pagination.totalPages}
          </span>
          
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === pagination.totalPages}
            className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

interface WorkoutCardProps {
  workout: WorkoutHistoryItem
  onComplete: (workoutId: string, rating: number, notes?: string) => void
  onDelete: (workoutId: string) => void
}

function WorkoutCard({ workout, onComplete, onDelete }: WorkoutCardProps) {
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [rating, setRating] = useState(5)
  const [notes, setNotes] = useState('')

  const handleComplete = () => {
    onComplete(workout.id, rating, notes)
    setShowCompleteModal(false)
    setRating(5)
    setNotes('')
  }

  return (
    <>
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <h3 className="text-lg font-semibold text-gray-900">{workout.title}</h3>
              {workout.isCompleted && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  ✅ Completed
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
              <div className="flex items-center space-x-1">
                <span>💪</span>
                <span>{workout.bodyParts.join(', ')}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{workout.days} days</span>
              </div>
              <div className="flex items-center space-x-1">
                <Zap className="w-4 h-4" />
                <span>{workout.level}</span>
              </div>
              {workout.duration && (
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{workout.duration} min</span>
                </div>
              )}
            </div>

            {workout.isCompleted && workout.rating && (
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm text-gray-600">Rating:</span>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < workout.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-gray-500">
              Created: {format(new Date(workout.createdAt), 'MMM dd, yyyy')}
              {workout.completedAt && (
                <> • Completed: {format(new Date(workout.completedAt), 'MMM dd, yyyy')}</>
              )}
            </p>
          </div>

          <div className="flex space-x-2 ml-4">
            {!workout.isCompleted && (
              <button
                onClick={() => setShowCompleteModal(true)}
                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                title="Mark as completed"
              >
                <Play className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => onDelete(workout.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete workout"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Complete Workout Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Complete Workout</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  How was your workout? (1-5 stars)
                </label>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="How did it go? Any observations?"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleComplete}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
              >
                Complete Workout
              </button>
              <button
                onClick={() => setShowCompleteModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

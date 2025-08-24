'use client'

import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, CheckCircle, Search, Filter, Camera } from 'lucide-react'
import toast from 'react-hot-toast'

interface Exercise {
  id: string
  name: string
  bodyPart: string
  difficulty: string
  videoUrl: string
  thumbnailUrl: string
  instructions: string[]
  commonMistakes: string[]
  muscles: string[]
  equipment: string[]
}

const SAMPLE_EXERCISES: Exercise[] = [
  {
    id: '1',
    name: 'Push-ups',
    bodyPart: 'Chest',
    difficulty: 'Beginner',
    videoUrl: '/videos/pushups.mp4',
    thumbnailUrl: '/images/pushups-thumb.jpg',
    instructions: [
      'Start in a plank position with hands slightly wider than shoulders',
      'Lower your body until chest nearly touches the floor',
      'Push back up to starting position',
      'Keep your core tight throughout the movement'
    ],
    commonMistakes: [
      'Sagging hips',
      'Flaring elbows too wide',
      'Not going through full range of motion',
      'Holding breath'
    ],
    muscles: ['Chest', 'Triceps', 'Shoulders', 'Core'],
    equipment: ['Bodyweight']
  },
  {
    id: '2',
    name: 'Squats',
    bodyPart: 'Legs',
    difficulty: 'Beginner',
    videoUrl: '/videos/squats.mp4',
    thumbnailUrl: '/images/squats-thumb.jpg',
    instructions: [
      'Stand with feet shoulder-width apart',
      'Lower your body by bending knees and hips',
      'Go down until thighs are parallel to floor',
      'Push through heels to return to start'
    ],
    commonMistakes: [
      'Knees caving inward',
      'Not going deep enough',
      'Leaning too far forward',
      'Rising on toes'
    ],
    muscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
    equipment: ['Bodyweight']
  },
  {
    id: '3',
    name: 'Deadlifts',
    bodyPart: 'Back',
    difficulty: 'Intermediate',
    videoUrl: '/videos/deadlifts.mp4',
    thumbnailUrl: '/images/deadlifts-thumb.jpg',
    instructions: [
      'Stand with feet hip-width apart, bar over mid-foot',
      'Bend at hips and knees to grip the bar',
      'Keep chest up and back straight',
      'Drive through heels to lift the bar',
      'Stand tall, then lower with control'
    ],
    commonMistakes: [
      'Rounding the back',
      'Bar drifting away from body',
      'Not engaging lats',
      'Hyperextending at the top'
    ],
    muscles: ['Hamstrings', 'Glutes', 'Lower Back', 'Traps'],
    equipment: ['Barbell', 'Plates']
  }
]

export default function ExerciseLibrary() {
  const [exercises, setExercises] = useState<Exercise[]>(SAMPLE_EXERCISES)
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterBodyPart, setFilterBodyPart] = useState('All')
  const [filterDifficulty, setFilterDifficulty] = useState('All')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const bodyParts = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core']
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced']

  const filteredExercises = exercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exercise.muscles.some(muscle => muscle.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesBodyPart = filterBodyPart === 'All' || exercise.bodyPart === filterBodyPart
    const matchesDifficulty = filterDifficulty === 'All' || exercise.difficulty === filterDifficulty
    
    return matchesSearch && matchesBodyPart && matchesDifficulty
  })

  const analyzeForm = async () => {
    if (!selectedExercise) return
    
    setIsAnalyzing(true)
    
    try {
      // Simulate AI form analysis
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock analysis results
      const analysisResults = {
        score: Math.floor(Math.random() * 30) + 70, // 70-100
        feedback: [
          'Good form overall!',
          'Try to keep your core more engaged',
          'Maintain steady breathing throughout the movement'
        ],
        improvements: [
          'Slow down the eccentric (lowering) phase',
          'Focus on full range of motion'
        ]
      }
      
      showFormFeedback(analysisResults)
      
    } catch (error) {
      console.error('Form analysis error:', error)
      toast.error('Form analysis failed')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const showFormFeedback = (analysis: any) => {
    toast.success(`Form Score: ${analysis.score}/100`, {
      duration: 5000,
      icon: '🎯'
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Exercise List */}
      <div className="space-y-4">
        {/* Search and Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search exercises..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <select
              value={filterBodyPart}
              onChange={(e) => setFilterBodyPart(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {bodyParts.map(part => (
                <option key={part} value={part}>{part}</option>
              ))}
            </select>
            
            <select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {difficulties.map(diff => (
                <option key={diff} value={diff}>{diff}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Exercise Cards */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              isSelected={selectedExercise?.id === exercise.id}
              onClick={() => setSelectedExercise(exercise)}
            />
          ))}
        </div>

        {filteredExercises.length === 0 && (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">🔍</div>
            <p className="text-gray-500">No exercises found</p>
          </div>
        )}
      </div>

      {/* Video Player and Details */}
      <div className="lg:col-span-2">
        {selectedExercise ? (
          <div className="space-y-6">
            {/* Video Player */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="relative bg-gray-900 rounded-lg overflow-hidden">
                {/* Placeholder for video - in real app, use actual video */}
                <div className="aspect-video flex items-center justify-center">
                  <div className="text-center text-white">
                    <Play className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-lg font-medium">{selectedExercise.name}</p>
                    <p className="text-gray-300">Video demonstration</p>
                  </div>
                </div>
                
                {/* Form Analysis Button */}
                <button
                  onClick={analyzeForm}
                  disabled={isAnalyzing}
                  className="absolute bottom-4 right-4 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Form'}</span>
                </button>
              </div>
            </div>

            {/* Exercise Details */}
            <ExerciseDetails exercise={selectedExercise} />
          </div>
        ) : (
          <div className="bg-white rounded-lg p-12 shadow-sm border border-gray-200 text-center">
            <div className="text-6xl mb-4">🎥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Exercise</h3>
            <p className="text-gray-500">
              Choose an exercise from the list to view video demonstration and detailed instructions.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

interface ExerciseCardProps {
  exercise: Exercise
  isSelected: boolean
  onClick: () => void
}

function ExerciseCard({ exercise, isSelected, onClick }: ExerciseCardProps) {
  const difficultyColors = {
    Beginner: 'bg-green-100 text-green-800',
    Intermediate: 'bg-yellow-100 text-yellow-800',
    Advanced: 'bg-red-100 text-red-800'
  }

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
        isSelected 
          ? 'border-purple-500 bg-purple-50' 
          : 'border-gray-200 hover:border-gray-300 bg-white'
      }`}
    >
      <div className="flex items-start space-x-3">
        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
          <span className="text-2xl">🏋️</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{exercise.name}</h3>
          <p className="text-sm text-gray-600">{exercise.bodyPart}</p>
          <div className="flex items-center space-x-2 mt-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              difficultyColors[exercise.difficulty as keyof typeof difficultyColors]
            }`}>
              {exercise.difficulty}
            </span>
            <span className="text-xs text-gray-500">
              {exercise.muscles.slice(0, 2).join(', ')}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function ExerciseDetails({ exercise }: { exercise: Exercise }) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{exercise.name}</h2>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>🎯 {exercise.bodyPart}</span>
            <span>📊 {exercise.difficulty}</span>
            <span>🏋️ {exercise.equipment.join(', ')}</span>
          </div>
        </div>

        {/* Muscles Worked */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Muscles Worked</h3>
          <div className="flex flex-wrap gap-2">
            {exercise.muscles.map((muscle, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {muscle}
              </span>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Instructions</h3>
          <ol className="space-y-2">
            {exercise.instructions.map((instruction, index) => (
              <li key={index} className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  {index + 1}
                </span>
                <span className="text-gray-700">{instruction}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Common Mistakes */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Common Mistakes</h3>
          <ul className="space-y-2">
            {exercise.commonMistakes.map((mistake, index) => (
              <li key={index} className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-5 h-5 text-red-500 mt-0.5">⚠️</span>
                <span className="text-gray-700">{mistake}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

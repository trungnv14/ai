'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Plus, Save, Utensils, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

interface NutritionGoals {
  goal: 'muscle_gain' | 'fat_loss' | 'maintenance'
  weight: number
  height: number
  age: number
  gender: 'male' | 'female'
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
}

interface Meal {
  id: string
  name: string
  time: string
  foods: Food[]
  calories: number
  macros: { protein: number; carbs: number; fat: number }
}

interface Food {
  name: string
  quantity: number
  unit: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

interface NutritionPlan {
  id?: string
  title: string
  calories: number
  protein: number
  carbs: number
  fat: number
  meals: Meal[]
}

export default function NutritionPlanner() {
  const { data: session } = useSession()
  const [nutritionGoals, setNutritionGoals] = useState<NutritionGoals>({
    goal: 'maintenance',
    weight: 70,
    height: 175,
    age: 30,
    gender: 'male',
    activityLevel: 'moderate'
  })
  const [nutritionPlan, setNutritionPlan] = useState<NutritionPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [showGoalsForm, setShowGoalsForm] = useState(true)

  const generateNutritionPlan = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/nutrition/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goals: nutritionGoals,
          workoutContext: 'current_user_workouts'
        })
      })

      if (response.ok) {
        const plan = await response.json()
        setNutritionPlan(plan)
        setShowGoalsForm(false)
        toast.success('Nutrition plan generated successfully!')
      } else {
        const error = await response.json()
        toast.error(error.message || 'Failed to generate nutrition plan')
      }
    } catch (error) {
      console.error('Generate nutrition plan error:', error)
      toast.error('Error generating nutrition plan')
    } finally {
      setLoading(false)
    }
  }

  const savePlan = async () => {
    if (!nutritionPlan) return

    try {
      const response = await fetch('/api/nutrition/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nutritionPlan)
      })

      if (response.ok) {
        toast.success('Nutrition plan saved!')
      } else {
        toast.error('Failed to save nutrition plan')
      }
    } catch (error) {
      toast.error('Error saving nutrition plan')
    }
  }

  if (showGoalsForm) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Set Your Nutrition Goals</h2>
          
          <div className="space-y-6">
            {/* Goal Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Primary Goal
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { value: 'fat_loss', label: 'Fat Loss', icon: '🔥', desc: 'Lose weight and reduce body fat' },
                  { value: 'maintenance', label: 'Maintenance', icon: '⚖️', desc: 'Maintain current weight' },
                  { value: 'muscle_gain', label: 'Muscle Gain', icon: '💪', desc: 'Build muscle and gain weight' }
                ].map((goal) => (
                  <button
                    key={goal.value}
                    onClick={() => setNutritionGoals({ ...nutritionGoals, goal: goal.value as any })}
                    className={`p-4 border-2 rounded-lg text-left transition-colors ${
                      nutritionGoals.goal === goal.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-2">{goal.icon}</div>
                    <div className="font-medium text-gray-900">{goal.label}</div>
                    <div className="text-xs text-gray-500 mt-1">{goal.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Personal Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={nutritionGoals.weight}
                  onChange={(e) => setNutritionGoals({ ...nutritionGoals, weight: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={nutritionGoals.height}
                  onChange={(e) => setNutritionGoals({ ...nutritionGoals, height: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  value={nutritionGoals.age}
                  onChange={(e) => setNutritionGoals({ ...nutritionGoals, age: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender
                </label>
                <select
                  value={nutritionGoals.gender}
                  onChange={(e) => setNutritionGoals({ ...nutritionGoals, gender: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            {/* Activity Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Activity Level
              </label>
              <div className="space-y-2">
                {[
                  { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
                  { value: 'light', label: 'Light', desc: 'Light exercise 1-3 days/week' },
                  { value: 'moderate', label: 'Moderate', desc: 'Moderate exercise 3-5 days/week' },
                  { value: 'active', label: 'Active', desc: 'Hard exercise 6-7 days/week' },
                  { value: 'very_active', label: 'Very Active', desc: 'Very hard exercise, physical job' }
                ].map((level) => (
                  <label key={level.value} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="activityLevel"
                      value={level.value}
                      checked={nutritionGoals.activityLevel === level.value}
                      onChange={(e) => setNutritionGoals({ ...nutritionGoals, activityLevel: e.target.value as any })}
                      className="text-green-600 focus:ring-green-500"
                    />
                    <div>
                      <div className="font-medium text-gray-900">{level.label}</div>
                      <div className="text-sm text-gray-500">{level.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={generateNutritionPlan}
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating Plan...</span>
                </>
              ) : (
                <>
                  <Utensils className="w-4 h-4" />
                  <span>Generate Nutrition Plan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!nutritionPlan) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🥗</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No nutrition plan generated</h3>
        <p className="text-gray-500 mb-4">Set your goals to generate a personalized nutrition plan.</p>
        <button
          onClick={() => setShowGoalsForm(true)}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          Set Nutrition Goals
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Plan Overview */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{nutritionPlan.title}</h2>
            <p className="text-gray-600">Daily nutrition plan based on your goals</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowGoalsForm(true)}
              className="px-4 py-2 text-green-600 border border-green-600 rounded-lg hover:bg-green-50 transition-colors"
            >
              Edit Goals
            </button>
            <button
              onClick={savePlan}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Plan</span>
            </button>
          </div>
        </div>

        {/* Macro Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{nutritionPlan.calories}</div>
            <div className="text-sm text-blue-600">Calories</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{nutritionPlan.protein}g</div>
            <div className="text-sm text-red-600">Protein</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{nutritionPlan.carbs}g</div>
            <div className="text-sm text-yellow-600">Carbs</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{nutritionPlan.fat}g</div>
            <div className="text-sm text-green-600">Fat</div>
          </div>
        </div>
      </div>

      {/* Meal Plan */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Daily Meal Plan</h3>
        {nutritionPlan.meals.map((meal, index) => (
          <MealCard key={index} meal={meal} />
        ))}
      </div>
    </div>
  )
}

function MealCard({ meal }: { meal: Meal }) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="text-lg font-medium text-gray-900">{meal.name}</h4>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{meal.time}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold text-gray-900">{meal.calories} cal</div>
          <div className="text-sm text-gray-500">
            P: {meal.macros.protein}g | C: {meal.macros.carbs}g | F: {meal.macros.fat}g
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {meal.foods.map((food, index) => (
          <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
            <div>
              <span className="font-medium text-gray-900">{food.name}</span>
              <span className="text-gray-500 ml-2">({food.quantity} {food.unit})</span>
            </div>
            <div className="text-sm text-gray-600">
              {food.calories} cal
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

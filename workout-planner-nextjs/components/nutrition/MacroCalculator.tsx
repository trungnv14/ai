'use client'

import { useState } from 'react'
import { Calculator, Info } from 'lucide-react'

interface MacroResults {
  bmr: number
  tdee: number
  calories: number
  protein: number
  carbs: number
  fat: number
  proteinCals: number
  carbsCals: number
  fatCals: number
}

export default function MacroCalculator() {
  const [formData, setFormData] = useState({
    weight: 70,
    height: 175,
    age: 30,
    gender: 'male' as 'male' | 'female',
    activityLevel: 'moderate' as 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active',
    goal: 'maintenance' as 'fat_loss' | 'maintenance' | 'muscle_gain'
  })
  const [results, setResults] = useState<MacroResults | null>(null)

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  }

  const calculateMacros = () => {
    // Calculate BMR using Mifflin-St Jeor Equation
    let bmr: number
    if (formData.gender === 'male') {
      bmr = 88.362 + (13.397 * formData.weight) + (4.799 * formData.height) - (5.677 * formData.age)
    } else {
      bmr = 447.593 + (9.247 * formData.weight) + (3.098 * formData.height) - (4.330 * formData.age)
    }

    // Calculate TDEE
    const tdee = bmr * activityMultipliers[formData.activityLevel]

    // Adjust calories based on goal
    let calories: number
    switch (formData.goal) {
      case 'fat_loss':
        calories = tdee * 0.8 // 20% deficit
        break
      case 'muscle_gain':
        calories = tdee * 1.15 // 15% surplus
        break
      default:
        calories = tdee
    }

    // Calculate macros
    // Protein: 2.2g per kg body weight for muscle gain, 1.8g for fat loss, 1.6g for maintenance
    let proteinPerKg: number
    switch (formData.goal) {
      case 'muscle_gain':
        proteinPerKg = 2.2
        break
      case 'fat_loss':
        proteinPerKg = 1.8
        break
      default:
        proteinPerKg = 1.6
    }

    const protein = formData.weight * proteinPerKg
    const proteinCals = protein * 4

    // Fat: 25-30% of total calories
    const fatPercentage = formData.goal === 'fat_loss' ? 0.25 : 0.3
    const fatCals = calories * fatPercentage
    const fat = fatCals / 9

    // Carbs: remaining calories
    const carbsCals = calories - proteinCals - fatCals
    const carbs = carbsCals / 4

    setResults({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      calories: Math.round(calories),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
      proteinCals: Math.round(proteinCals),
      carbsCals: Math.round(carbsCals),
      fatCals: Math.round(fatCals)
    })
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Calculator Form */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center space-x-2">
            <Calculator className="w-5 h-5" />
            <span>Macro Calculator</span>
          </h2>

          <div className="space-y-4">
            {/* Personal Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            {/* Activity Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Activity Level
              </label>
              <select
                value={formData.activityLevel}
                onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="sedentary">Sedentary (little/no exercise)</option>
                <option value="light">Light (light exercise 1-3 days/week)</option>
                <option value="moderate">Moderate (moderate exercise 3-5 days/week)</option>
                <option value="active">Active (hard exercise 6-7 days/week)</option>
                <option value="very_active">Very Active (very hard exercise, physical job)</option>
              </select>
            </div>

            {/* Goal */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Goal
              </label>
              <select
                value={formData.goal}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="fat_loss">Fat Loss (-20% calories)</option>
                <option value="maintenance">Maintenance (maintain weight)</option>
                <option value="muscle_gain">Muscle Gain (+15% calories)</option>
              </select>
            </div>

            <button
              onClick={calculateMacros}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Calculator className="w-4 h-4" />
              <span>Calculate Macros</span>
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {results ? (
            <>
              {/* Calorie Results */}
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Calorie Requirements</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">BMR (Base Metabolic Rate)</span>
                    <span className="font-semibold">{results.bmr} cal</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">TDEE (Total Daily Energy)</span>
                    <span className="font-semibold">{results.tdee} cal</span>
                  </div>
                  <div className="flex justify-between items-center border-t pt-3">
                    <span className="text-gray-900 font-medium">Target Daily Calories</span>
                    <span className="font-bold text-lg text-blue-600">{results.calories} cal</span>
                  </div>
                </div>
              </div>

              {/* Macro Results */}
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Macronutrient Breakdown</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <div>
                      <div className="font-medium text-red-800">Protein</div>
                      <div className="text-sm text-red-600">{results.proteinCals} calories</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-red-600">{results.protein}g</div>
                      <div className="text-sm text-red-600">
                        {Math.round((results.proteinCals / results.calories) * 100)}%
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                    <div>
                      <div className="font-medium text-yellow-800">Carbohydrates</div>
                      <div className="text-sm text-yellow-600">{results.carbsCals} calories</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-yellow-600">{results.carbs}g</div>
                      <div className="text-sm text-yellow-600">
                        {Math.round((results.carbsCals / results.calories) * 100)}%
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="font-medium text-green-800">Fat</div>
                      <div className="text-sm text-green-600">{results.fatCals} calories</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-green-600">{results.fat}g</div>
                      <div className="text-sm text-green-600">
                        {Math.round((results.fatCals / results.calories) * 100)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tips */}
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-start space-x-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-2">Tips for Success</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Track your food intake for at least 2 weeks to see results</li>
                      <li>• Adjust portions based on your progress and energy levels</li>
                      <li>• Prioritize whole foods and adequate hydration</li>
                      <li>• Consider meal timing around your workouts</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 text-center">
              <div className="text-6xl mb-4">🧮</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Calculate Your Macros</h3>
              <p className="text-gray-500">
                Enter your information on the left to get personalized macro recommendations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

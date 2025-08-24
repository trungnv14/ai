'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { format } from 'date-fns'
import { Calendar, Trash2, Edit, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

interface NutritionPlan {
  id: string
  title: string
  calories: number
  protein: number
  carbs: number
  fat: number
  meals: string // JSON string
  createdAt: Date
  isActive: boolean
}

export default function NutritionHistory() {
  const { data: session } = useSession()
  const [plans, setPlans] = useState<NutritionPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState<NutritionPlan | null>(null)

  useEffect(() => {
    if (session?.user?.id) {
      fetchNutritionPlans()
    }
  }, [session])

  const fetchNutritionPlans = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/nutrition/plans')
      
      if (response.ok) {
        const data = await response.json()
        setPlans(data.plans)
      } else {
        toast.error('Failed to fetch nutrition plans')
      }
    } catch (error) {
      console.error('Fetch nutrition plans error:', error)
      toast.error('Error loading nutrition plans')
    } finally {
      setLoading(false)
    }
  }

  const deletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this nutrition plan?')) return

    try {
      const response = await fetch(`/api/nutrition/plans/${planId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Nutrition plan deleted')
        fetchNutritionPlans()
      } else {
        toast.error('Failed to delete nutrition plan')
      }
    } catch (error) {
      toast.error('Error deleting nutrition plan')
    }
  }

  const setActivePlan = async (planId: string) => {
    try {
      const response = await fetch(`/api/nutrition/plans/${planId}/activate`, {
        method: 'POST'
      })

      if (response.ok) {
        toast.success('Nutrition plan activated')
        fetchNutritionPlans()
      } else {
        toast.error('Failed to activate nutrition plan')
      }
    } catch (error) {
      toast.error('Error activating nutrition plan')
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
      {plans.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No nutrition plans found</h3>
          <p className="text-gray-500">
            Create your first nutrition plan to see it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Plans List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Your Nutrition Plans</h2>
            {plans.map((plan) => (
              <NutritionPlanCard
                key={plan.id}
                plan={plan}
                onDelete={deletePlan}
                onActivate={setActivePlan}
                onView={setSelectedPlan}
                isSelected={selectedPlan?.id === plan.id}
              />
            ))}
          </div>

          {/* Plan Details */}
          <div className="sticky top-6">
            {selectedPlan ? (
              <PlanDetails plan={selectedPlan} />
            ) : (
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 text-center">
                <div className="text-6xl mb-4">👁️</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Plan</h3>
                <p className="text-gray-500">
                  Click on a nutrition plan to view its details.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

interface NutritionPlanCardProps {
  plan: NutritionPlan
  onDelete: (planId: string) => void
  onActivate: (planId: string) => void
  onView: (plan: NutritionPlan) => void
  isSelected: boolean
}

function NutritionPlanCard({ plan, onDelete, onActivate, onView, isSelected }: NutritionPlanCardProps) {
  return (
    <div 
      className={`bg-white rounded-lg p-6 shadow-sm border-2 cursor-pointer transition-all ${
        isSelected ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={() => onView(plan)}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">{plan.title}</h3>
            {plan.isActive && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            )}
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>{plan.calories} cal</span>
            <span>P: {plan.protein}g</span>
            <span>C: {plan.carbs}g</span>
            <span>F: {plan.fat}g</span>
          </div>
        </div>
        
        <div className="flex space-x-2 ml-4" onClick={(e) => e.stopPropagation()}>
          {!plan.isActive && (
            <button
              onClick={() => onActivate(plan.id)}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Set as active plan"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onDelete(plan.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete plan"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-1">
          <Calendar className="w-3 h-3" />
          <span>Created {format(new Date(plan.createdAt), 'MMM dd, yyyy')}</span>
        </div>
      </div>
    </div>
  )
}

function PlanDetails({ plan }: { plan: NutritionPlan }) {
  const meals = JSON.parse(plan.meals)

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">{plan.title}</h3>
        {plan.isActive && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            ✅ Active Plan
          </span>
        )}
      </div>

      {/* Macro Summary */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-xl font-bold text-blue-600">{plan.calories}</div>
          <div className="text-sm text-blue-600">Calories</div>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="text-xl font-bold text-red-600">{plan.protein}g</div>
          <div className="text-sm text-red-600">Protein</div>
        </div>
        <div className="text-center p-3 bg-yellow-50 rounded-lg">
          <div className="text-xl font-bold text-yellow-600">{plan.carbs}g</div>
          <div className="text-sm text-yellow-600">Carbs</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-xl font-bold text-green-600">{plan.fat}g</div>
          <div className="text-sm text-green-600">Fat</div>
        </div>
      </div>

      {/* Meals */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Meals</h4>
        {meals.map((meal: any, index: number) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <h5 className="font-medium text-gray-900">{meal.name}</h5>
              <span className="text-sm text-gray-600">{meal.calories} cal</span>
            </div>
            <div className="text-sm text-gray-500 mb-2">{meal.time}</div>
            <div className="space-y-1">
              {meal.foods.map((food: any, foodIndex: number) => (
                <div key={foodIndex} className="flex justify-between text-sm">
                  <span>{food.name} ({food.quantity} {food.unit})</span>
                  <span>{food.calories} cal</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 text-xs text-gray-500">
        Created on {format(new Date(plan.createdAt), 'MMMM dd, yyyy')}
      </div>
    </div>
  )
}

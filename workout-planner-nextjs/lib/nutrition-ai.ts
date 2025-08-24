import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

interface NutritionGoals {
  goal: 'muscle_gain' | 'fat_loss' | 'maintenance'
  weight: number
  height: number
  age: number
  gender: 'male' | 'female'
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
}

interface Workout {
  bodyParts: string
  level: string
  duration?: number
}

export async function generateNutritionPlan(goals: NutritionGoals, recentWorkouts: Workout[]) {
  // Calculate BMR and TDEE
  const { bmr, tdee, targetCalories } = calculateCalories(goals)
  
  // Calculate macros
  const macros = calculateMacros(goals, targetCalories)

  // Generate meal plan using AI
  const mealPlan = await generateMealPlan(goals, macros, recentWorkouts)

  return {
    title: `${goals.goal.replace('_', ' ').toUpperCase()} Nutrition Plan`,
    calories: targetCalories,
    protein: macros.protein,
    carbs: macros.carbs,
    fat: macros.fat,
    meals: mealPlan
  }
}

function calculateCalories(goals: NutritionGoals) {
  // Calculate BMR using Mifflin-St Jeor Equation
  let bmr: number
  if (goals.gender === 'male') {
    bmr = 88.362 + (13.397 * goals.weight) + (4.799 * goals.height) - (5.677 * goals.age)
  } else {
    bmr = 447.593 + (9.247 * goals.weight) + (3.098 * goals.height) - (4.330 * goals.age)
  }

  // Activity multipliers
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  }

  const tdee = bmr * activityMultipliers[goals.activityLevel]

  // Adjust calories based on goal
  let targetCalories: number
  switch (goals.goal) {
    case 'fat_loss':
      targetCalories = tdee * 0.8 // 20% deficit
      break
    case 'muscle_gain':
      targetCalories = tdee * 1.15 // 15% surplus
      break
    default:
      targetCalories = tdee
  }

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories: Math.round(targetCalories)
  }
}

function calculateMacros(goals: NutritionGoals, calories: number) {
  // Protein calculation
  let proteinPerKg: number
  switch (goals.goal) {
    case 'muscle_gain':
      proteinPerKg = 2.2
      break
    case 'fat_loss':
      proteinPerKg = 1.8
      break
    default:
      proteinPerKg = 1.6
  }

  const protein = Math.round(goals.weight * proteinPerKg)
  const proteinCals = protein * 4

  // Fat calculation (25-30% of calories)
  const fatPercentage = goals.goal === 'fat_loss' ? 0.25 : 0.3
  const fatCals = calories * fatPercentage
  const fat = Math.round(fatCals / 9)

  // Carbs (remaining calories)
  const carbsCals = calories - proteinCals - fatCals
  const carbs = Math.round(carbsCals / 4)

  return { protein, carbs, fat }
}

async function generateMealPlan(goals: NutritionGoals, macros: any, recentWorkouts: Workout[]) {
  const workoutContext = recentWorkouts.length > 0 
    ? `Recent workouts: ${recentWorkouts.map(w => `${JSON.parse(w.bodyParts).join(', ')} (${w.level})`).join(', ')}`
    : 'No recent workout data'

  const prompt = `Create a detailed daily meal plan for a ${goals.age}-year-old ${goals.gender} with the following specifications:

GOALS:
- Primary goal: ${goals.goal.replace('_', ' ')}
- Weight: ${goals.weight}kg
- Height: ${goals.height}cm
- Activity level: ${goals.activityLevel.replace('_', ' ')}

NUTRITION TARGETS:
- Calories: ${macros.protein * 4 + macros.carbs * 4 + macros.fat * 9} calories
- Protein: ${macros.protein}g
- Carbohydrates: ${macros.carbs}g
- Fat: ${macros.fat}g

WORKOUT CONTEXT:
${workoutContext}

Please create a meal plan with 4-5 meals (breakfast, lunch, dinner, and 1-2 snacks) that:
1. Meets the exact macro targets
2. Uses whole, nutritious foods
3. Is practical and easy to prepare
4. Considers meal timing around workouts
5. Includes portion sizes and cooking methods

Return the response as a JSON object with this exact structure:
[
  {
    "id": "meal1",
    "name": "Breakfast",
    "time": "7:00 AM",
    "calories": 450,
    "macros": {"protein": 25, "carbs": 45, "fat": 15},
    "foods": [
      {"name": "Oatmeal", "quantity": 80, "unit": "g", "calories": 300, "protein": 10, "carbs": 54, "fat": 6},
      {"name": "Banana", "quantity": 1, "unit": "medium", "calories": 105, "protein": 1, "carbs": 27, "fat": 0},
      {"name": "Almonds", "quantity": 15, "unit": "g", "calories": 90, "protein": 3, "carbs": 3, "fat": 8}
    ]
  }
]

Make sure the total calories and macros across all meals match the targets exactly.`

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a professional nutritionist and meal planning expert. Create detailed, practical meal plans that meet exact nutritional requirements. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.1-70b-versatile",
      temperature: 0.7,
      max_tokens: 2000,
    })

    const response = completion.choices[0]?.message?.content
    if (!response) {
      throw new Error('No response from AI')
    }

    // Parse JSON response
    const mealPlan = JSON.parse(response)
    
    // Validate and ensure we have proper meal structure
    if (!Array.isArray(mealPlan)) {
      throw new Error('Invalid meal plan format')
    }

    return mealPlan
  } catch (error) {
    console.error('AI meal generation error:', error)
    
    // Fallback meal plan
    return generateFallbackMealPlan(macros)
  }
}

function generateFallbackMealPlan(macros: any) {
  const totalCalories = macros.protein * 4 + macros.carbs * 4 + macros.fat * 9

  return [
    {
      id: "breakfast",
      name: "Breakfast",
      time: "7:00 AM",
      calories: Math.round(totalCalories * 0.25),
      macros: {
        protein: Math.round(macros.protein * 0.25),
        carbs: Math.round(macros.carbs * 0.3),
        fat: Math.round(macros.fat * 0.25)
      },
      foods: [
        { name: "Oatmeal with berries", quantity: 1, unit: "bowl", calories: Math.round(totalCalories * 0.15), protein: Math.round(macros.protein * 0.15), carbs: Math.round(macros.carbs * 0.2), fat: Math.round(macros.fat * 0.1) },
        { name: "Greek yogurt", quantity: 150, unit: "g", calories: Math.round(totalCalories * 0.1), protein: Math.round(macros.protein * 0.1), carbs: Math.round(macros.carbs * 0.1), fat: Math.round(macros.fat * 0.15) }
      ]
    },
    {
      id: "lunch",
      name: "Lunch",
      time: "12:30 PM",
      calories: Math.round(totalCalories * 0.35),
      macros: {
        protein: Math.round(macros.protein * 0.35),
        carbs: Math.round(macros.carbs * 0.35),
        fat: Math.round(macros.fat * 0.3)
      },
      foods: [
        { name: "Grilled chicken breast", quantity: 150, unit: "g", calories: Math.round(totalCalories * 0.2), protein: Math.round(macros.protein * 0.25), carbs: 0, fat: Math.round(macros.fat * 0.1) },
        { name: "Brown rice", quantity: 100, unit: "g", calories: Math.round(totalCalories * 0.1), protein: Math.round(macros.protein * 0.05), carbs: Math.round(macros.carbs * 0.25), fat: Math.round(macros.fat * 0.05) },
        { name: "Mixed vegetables", quantity: 200, unit: "g", calories: Math.round(totalCalories * 0.05), protein: Math.round(macros.protein * 0.05), carbs: Math.round(macros.carbs * 0.1), fat: Math.round(macros.fat * 0.15) }
      ]
    },
    {
      id: "dinner",
      name: "Dinner",
      time: "7:00 PM",
      calories: Math.round(totalCalories * 0.3),
      macros: {
        protein: Math.round(macros.protein * 0.3),
        carbs: Math.round(macros.carbs * 0.25),
        fat: Math.round(macros.fat * 0.35)
      },
      foods: [
        { name: "Salmon fillet", quantity: 120, unit: "g", calories: Math.round(totalCalories * 0.15), protein: Math.round(macros.protein * 0.2), carbs: 0, fat: Math.round(macros.fat * 0.2) },
        { name: "Sweet potato", quantity: 150, unit: "g", calories: Math.round(totalCalories * 0.1), protein: Math.round(macros.protein * 0.05), carbs: Math.round(macros.carbs * 0.2), fat: 0 },
        { name: "Avocado", quantity: 50, unit: "g", calories: Math.round(totalCalories * 0.05), protein: Math.round(macros.protein * 0.05), carbs: Math.round(macros.carbs * 0.05), fat: Math.round(macros.fat * 0.15) }
      ]
    },
    {
      id: "snack",
      name: "Post-Workout Snack",
      time: "4:00 PM",
      calories: Math.round(totalCalories * 0.1),
      macros: {
        protein: Math.round(macros.protein * 0.1),
        carbs: Math.round(macros.carbs * 0.1),
        fat: Math.round(macros.fat * 0.1)
      },
      foods: [
        { name: "Protein shake with banana", quantity: 1, unit: "serving", calories: Math.round(totalCalories * 0.1), protein: Math.round(macros.protein * 0.1), carbs: Math.round(macros.carbs * 0.1), fat: Math.round(macros.fat * 0.1) }
      ]
    }
  ]
}

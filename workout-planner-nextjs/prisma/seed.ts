import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create achievements
  const achievements = [
    {
      id: 'first-workout',
      title: 'First Steps',
      description: 'Complete your first workout',
      icon: '🎯',
      category: 'milestone',
      requirement: 1,
      points: 10
    },
    {
      id: 'workout-streak-7',
      title: 'Week Warrior',
      description: 'Complete workouts for 7 days in a row',
      icon: '🔥',
      category: 'streak',
      requirement: 7,
      points: 50
    },
    {
      id: 'workout-streak-30',
      title: 'Monthly Master',
      description: 'Complete workouts for 30 days in a row',
      icon: '💪',
      category: 'streak',
      requirement: 30,
      points: 200
    },
    {
      id: 'total-workouts-10',
      title: 'Getting Started',
      description: 'Complete 10 total workouts',
      icon: '⭐',
      category: 'consistency',
      requirement: 10,
      points: 25
    },
    {
      id: 'total-workouts-50',
      title: 'Fitness Enthusiast',
      description: 'Complete 50 total workouts',
      icon: '🏆',
      category: 'consistency',
      requirement: 50,
      points: 100
    },
    {
      id: 'total-workouts-100',
      title: 'Fitness Legend',
      description: 'Complete 100 total workouts',
      icon: '👑',
      category: 'consistency',
      requirement: 100,
      points: 250
    },
    {
      id: 'strength-gains',
      title: 'Getting Stronger',
      description: 'Increase your strength level',
      icon: '💪',
      category: 'strength',
      requirement: 1,
      points: 30
    },
    {
      id: 'perfect-week',
      title: 'Perfect Week',
      description: 'Complete all planned workouts in a week',
      icon: '✨',
      category: 'consistency',
      requirement: 7,
      points: 75
    }
  ]

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { id: achievement.id },
      update: achievement,
      create: achievement
    })
  }

  console.log('✅ Achievements seeded successfully')
  console.log(`📊 Created ${achievements.length} achievements`)
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

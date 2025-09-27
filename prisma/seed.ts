import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create a test user
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
    },
  })

  // Create a root board
  const rootBoard = await prisma.board.upsert({
    where: { id: 'root-board-id' },
    update: {},
    create: {
      id: 'root-board-id',
      title: 'Investigation Board',
      ownerId: user.id,
    },
  })

  // Create some sample cards
  await prisma.card.create({
    data: {
      title: 'Suspect #1',
      body: 'John Doe - Age 35, works at TechCorp',
      x: 100,
      y: 150,
      w: 250,
      h: 180,
      z: 1,
      boardId: rootBoard.id,
    },
  })

  await prisma.card.create({
    data: {
      title: 'Evidence A',
      body: 'Security camera footage from parking lot',
      x: 400,
      y: 200,
      w: 220,
      h: 160,
      z: 2,
      boardId: rootBoard.id,
    },
  })

  await prisma.card.create({
    data: {
      title: 'Timeline',
      body: 'March 15 - Initial incident reported\\nMarch 16 - Investigation begins',
      x: 700,
      y: 100,
      w: 280,
      h: 200,
      z: 3,
      boardId: rootBoard.id,
    },
  })

  console.log('✅ Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
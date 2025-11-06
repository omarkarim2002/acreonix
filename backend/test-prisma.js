import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({ log: ['query', 'error'] })

try {
  const count = await prisma.user.count()
  console.log('✅ Prisma connected successfully!')
  console.log(`📊 User count: ${count}`)
  
  // Try to insert a user
  const user = await prisma.user.create({
    data: {
      email: 'prisma-test@test.com',
      full_name: 'Prisma Test',
      role: 'user'
    }
  })
  console.log('✅ User created:', user.email)
} catch (error) {
  console.error('❌ Prisma error:', error.message)
  process.exit(1)
} finally {
  await prisma.$disconnect()
}

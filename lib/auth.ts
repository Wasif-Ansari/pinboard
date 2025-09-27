// Simple auth stub - in production, use NextAuth.js or similar
import { prisma } from './prisma'

export interface AuthUser {
  id: string
  email: string
  name?: string
}

// Mock user for development - replace with real auth
export const getCurrentUser = async (): Promise<AuthUser> => {
  // Get the test user from database
  let user = await prisma.user.findUnique({
    where: { email: 'test@example.com' }
  })

  // If user doesn't exist, create it
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User'
      }
    })
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name || undefined
  }
}

// Placeholder for authentication check
export const isAuthenticated = (): boolean => {
  return true // Always return true for demo
}

// Placeholder for session management
export const getSession = async () => {
  const user = await getCurrentUser()
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name
    }
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

// GET /api/boards - List all boards for a user
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    const userId = user.id

    const boards = await prisma.board.findMany({
      where: { ownerId: userId },
      include: {
        _count: {
          select: { cards: true }
        }
      },
      orderBy: { updatedAt: 'desc' }
    })

    return NextResponse.json(boards)
  } catch (error) {
    console.error('Error fetching boards:', error)
    return NextResponse.json(
      { error: 'Failed to fetch boards' },
      { status: 500 }
    )
  }
}

// POST /api/boards - Create a new board
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, parentCard } = body
    
    const user = await getCurrentUser()
    const userId = user.id

    const board = await prisma.board.create({
      data: {
        title,
        ownerId: userId,
        parentCard,
      },
      include: {
        _count: {
          select: { cards: true }
        }
      }
    })

    return NextResponse.json(board, { status: 201 })
  } catch (error) {
    console.error('Error creating board:', error)
    return NextResponse.json(
      { error: 'Failed to create board' },
      { status: 500 }
    )
  }
}
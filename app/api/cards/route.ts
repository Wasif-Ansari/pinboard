import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/cards - Get cards for a specific board
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const boardId = searchParams.get('boardId')
    
    if (!boardId) {
      return NextResponse.json(
        { error: 'boardId is required' },
        { status: 400 }
      )
    }

    const cards = await prisma.card.findMany({
      where: { boardId },
      include: {
        attachments: true,
        childBoard: {
          select: { id: true, title: true }
        }
      },
      orderBy: { z: 'asc' }
    })

    return NextResponse.json(cards)
  } catch (error) {
    console.error('Error fetching cards:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cards' },
      { status: 500 }
    )
  }
}

// POST /api/cards - Create a new card
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { boardId, title, body: cardBody, x, y, w = 200, h = 150, z = 0 } = body

    const card = await prisma.card.create({
      data: {
        boardId,
        title,
        body: cardBody,
        x,
        y,
        w,
        h,
        z,
      },
      include: {
        attachments: true,
        childBoard: {
          select: { id: true, title: true }
        }
      }
    })

    return NextResponse.json(card, { status: 201 })
  } catch (error) {
    console.error('Error creating card:', error)
    return NextResponse.json(
      { error: 'Failed to create card' },
      { status: 500 }
    )
  }
}
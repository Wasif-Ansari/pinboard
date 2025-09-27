import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/cards/[id] - Get a specific card
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const card = await prisma.card.findUnique({
      where: { id },
      include: {
        attachments: true,
        childBoard: {
          select: { id: true, title: true }
        }
      }
    })

    if (!card) {
      return NextResponse.json(
        { error: 'Card not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(card)
  } catch (error) {
    console.error('Error fetching card:', error)
    return NextResponse.json(
      { error: 'Failed to fetch card' },
      { status: 500 }
    )
  }
}

// PUT /api/cards/[id] - Update a card
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, body: cardBody, x, y, w, h, z, childBoardId } = body

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (cardBody !== undefined) updateData.body = cardBody
    if (x !== undefined) updateData.x = x
    if (y !== undefined) updateData.y = y
    if (w !== undefined) updateData.w = w
    if (h !== undefined) updateData.h = h
    if (z !== undefined) updateData.z = z
    if (childBoardId !== undefined) updateData.childBoardId = childBoardId

    const card = await prisma.card.update({
      where: { id },
      data: updateData,
      include: {
        attachments: true,
        childBoard: {
          select: { id: true, title: true }
        }
      }
    })

    return NextResponse.json(card)
  } catch (error) {
    console.error('Error updating card:', error)
    return NextResponse.json(
      { error: 'Failed to update card' },
      { status: 500 }
    )
  }
}

// DELETE /api/cards/[id] - Delete a card
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.card.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting card:', error)
    return NextResponse.json(
      { error: 'Failed to delete card' },
      { status: 500 }
    )
  }
}
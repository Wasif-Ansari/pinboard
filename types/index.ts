export interface User {
  id: string
  email: string
  name?: string | null
  createdAt: Date
}

export interface Board {
  id: string
  title: string
  ownerId: string
  parentCard?: string | null
  createdAt: Date
  updatedAt: Date
  owner?: User
  cards?: Card[]
  _count?: {
    cards: number
  }
}

export interface Card {
  id: string
  boardId: string
  title: string
  body?: string | null
  x: number
  y: number
  w: number
  h: number
  z: number
  childBoardId?: string | null
  createdAt: Date
  updatedAt: Date
  attachments?: Attachment[]
  childBoard?: {
    id: string
    title: string
  } | null
}

export interface Attachment {
  id: string
  cardId: string
  filename: string
  url: string
  mime: string
  size: number
  createdAt: Date
}

export interface ViewportState {
  scale: number
  offsetX: number
  offsetY: number
}

export interface DragState {
  isDragging: boolean
  dragType: 'card' | 'board' | null
  draggedCardId?: string
  startX: number
  startY: number
  initialX: number
  initialY: number
}

export interface CreateCardData {
  title: string
  body?: string
  x: number
  y: number
  w?: number
  h?: number
  z?: number
}
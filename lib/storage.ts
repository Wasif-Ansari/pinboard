import { Board as BoardType, Card as CardType } from '@/types'

const STORAGE_KEYS = {
  BOARDS: 'pinboard_boards',
  CURRENT_BOARD: 'pinboard_current_board',
  OFFLINE_CHANGES: 'pinboard_offline_changes',
}

export interface OfflineChange {
  type: 'create_card' | 'update_card' | 'delete_card' | 'create_board' | 'update_board'
  timestamp: number
  data: any
  id?: string
}

// Board storage
export const saveBoardsToStorage = (boards: BoardType[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.BOARDS, JSON.stringify(boards))
  }
}

export const loadBoardsFromStorage = (): BoardType[] => {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BOARDS)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.warn('Failed to load boards from storage:', error)
    return []
  }
}

export const saveCurrentBoardToStorage = (board: BoardType | null) => {
  if (typeof window !== 'undefined') {
    if (board) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_BOARD, JSON.stringify(board))
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_BOARD)
    }
  }
}

export const loadCurrentBoardFromStorage = (): BoardType | null => {
  if (typeof window === 'undefined') return null
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_BOARD)
    return stored ? JSON.parse(stored) : null
  } catch (error) {
    console.warn('Failed to load current board from storage:', error)
    return null
  }
}

// Offline changes queue
export const addOfflineChange = (change: OfflineChange) => {
  if (typeof window === 'undefined') return
  
  try {
    const existing = getOfflineChanges()
    existing.push(change)
    localStorage.setItem(STORAGE_KEYS.OFFLINE_CHANGES, JSON.stringify(existing))
  } catch (error) {
    console.warn('Failed to save offline change:', error)
  }
}

export const getOfflineChanges = (): OfflineChange[] => {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.OFFLINE_CHANGES)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.warn('Failed to load offline changes:', error)
    return []
  }
}

export const clearOfflineChanges = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.OFFLINE_CHANGES)
  }
}

// Export/Import functionality
export const exportBoardData = (board: BoardType): string => {
  const exportData = {
    board: {
      id: board.id,
      title: board.title,
      cards: board.cards?.map(card => ({
        id: card.id,
        title: card.title,
        body: card.body,
        x: card.x,
        y: card.y,
        w: card.w,
        h: card.h,
        z: card.z,
        attachments: card.attachments,
        childBoard: card.childBoard,
      })) || []
    },
    exportDate: new Date().toISOString(),
    version: '1.0'
  }
  
  return JSON.stringify(exportData, null, 2)
}

export const importBoardData = (jsonData: string): BoardType | null => {
  try {
    const parsed = JSON.parse(jsonData)
    
    if (parsed.version !== '1.0' || !parsed.board) {
      throw new Error('Invalid or unsupported export format')
    }
    
    return parsed.board as BoardType
  } catch (error) {
    console.error('Failed to parse import data:', error)
    return null
  }
}

// Network status detection
export const isOnline = (): boolean => {
  return typeof window !== 'undefined' && navigator.onLine
}

// Sync offline changes when back online
export const syncOfflineChanges = async (): Promise<void> => {
  if (!isOnline()) return
  
  const changes = getOfflineChanges()
  if (changes.length === 0) return
  
  try {
    // Process changes in order
    for (const change of changes) {
      try {
        switch (change.type) {
          case 'create_card':
            await fetch('/api/cards', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(change.data),
            })
            break
          
          case 'update_card':
            await fetch(`/api/cards/${change.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(change.data),
            })
            break
          
          case 'delete_card':
            await fetch(`/api/cards/${change.id}`, {
              method: 'DELETE',
            })
            break
          
          case 'create_board':
            await fetch('/api/boards', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(change.data),
            })
            break
          
          case 'update_board':
            await fetch(`/api/boards/${change.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(change.data),
            })
            break
        }
      } catch (error) {
        console.warn(`Failed to sync change ${change.type}:`, error)
        // Continue with other changes even if one fails
      }
    }
    
    // Clear successfully synced changes
    clearOfflineChanges()
    console.log('Offline changes synced successfully')
  } catch (error) {
    console.error('Failed to sync offline changes:', error)
  }
}

// Auto-sync when connection is restored
if (typeof window !== 'undefined') {
  window.addEventListener('online', syncOfflineChanges)
}
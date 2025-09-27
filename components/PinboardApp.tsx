'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { Board as BoardType, Card as CardType } from '@/types'
import { BoardView } from './BoardView'
import { Sidebar } from './Sidebar'
import { Toolbar } from './Toolbar'
import { CardEditor } from './CardEditor'
import { Breadcrumbs } from './Breadcrumbs'

interface PinboardAppProps {
  initialBoard?: BoardType
}

export function PinboardApp({ initialBoard }: PinboardAppProps) {
  const [boards, setBoards] = useState<BoardType[]>([])
  const [currentBoard, setCurrentBoard] = useState<BoardType | null>(initialBoard || null)
  const [boardHierarchy, setBoardHierarchy] = useState<BoardType[]>([])
  const [selectedCard, setSelectedCard] = useState<CardType | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Load current board data when board changes
  useEffect(() => {
    if (currentBoard?.id) {
      loadBoardData(currentBoard.id)
    }
  }, [currentBoard?.id])

  // Load boards on mount
  useEffect(() => {
    const initializeBoards = async () => {
      try {
        const response = await fetch('/api/boards')
        if (response.ok) {
          const boardsData = await response.json()
          setBoards(boardsData)
          
          // If no current board, select the first one
          if (!currentBoard && boardsData.length > 0) {
            setCurrentBoard(boardsData[0])
            setBoardHierarchy([boardsData[0]])
          }
        }
      } catch (error) {
        console.error('Failed to load boards:', error)
      }
    }
    
    initializeBoards()
  }, [])

  const loadBoardData = async (boardId: string) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/boards/${boardId}`)
      if (response.ok) {
        const boardData = await response.json()
        setCurrentBoard(boardData)
      }
    } catch (error) {
      console.error('Failed to load board data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateBoard = async (title: string) => {
    try {
      const response = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      
      if (response.ok) {
        const newBoard = await response.json()
        setBoards(prev => [newBoard, ...prev])
        setCurrentBoard(newBoard)
        setBoardHierarchy([newBoard])
      }
    } catch (error) {
      console.error('Failed to create board:', error)
    }
  }

  const handleSwitchBoard = (board: BoardType) => {
    setCurrentBoard(board)
    setBoardHierarchy([board])
    setSelectedCard(null)
    setIsEditing(false)
  }

  const handleCardSelect = (card: CardType) => {
    setSelectedCard(card)
  }

  const handleCardEdit = (card: CardType) => {
    setSelectedCard(card)
    setIsEditing(true)
  }

  const handleCardUpdate = useCallback(async (cardId: string, updates: Partial<CardType>) => {
    try {
      // Optimistically update the UI immediately for smooth experience
      setCurrentBoard(prev => {
        if (!prev) return prev
        return {
          ...prev,
          cards: prev.cards?.map(card => 
            card.id === cardId ? { ...card, ...updates } : card
          ) || []
        }
      })
      
      // Update selected card if it's the one being updated
      if (selectedCard?.id === cardId) {
        setSelectedCard(prev => prev ? { ...prev, ...updates } : prev)
      }
      
      // Then sync with the server
      const response = await fetch(`/api/cards/${cardId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      
      if (!response.ok) {
        // Revert optimistic update if server update fails
        if (currentBoard?.id) {
          loadBoardData(currentBoard.id)
        }
      }
    } catch (error) {
      console.error('Failed to update card:', error)
    }
  }, [selectedCard, currentBoard?.id])

  const handleCardDelete = useCallback(async (cardId: string) => {
    try {
      // Optimistically remove from UI immediately
      setCurrentBoard(prev => {
        if (!prev) return prev
        return {
          ...prev,
          cards: prev.cards?.filter(card => card.id !== cardId) || []
        }
      })
      
      // Clear selection if the deleted card was selected
      if (selectedCard?.id === cardId) {
        setSelectedCard(null)
      }
      
      // Delete from server
      const response = await fetch(`/api/cards/${cardId}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast.success('Card deleted successfully')
      } else {
        // Revert optimistic update if server delete fails
        if (currentBoard?.id) {
          loadBoardData(currentBoard.id)
        }
        toast.error('Failed to delete card')
      }
    } catch (error) {
      console.error('Failed to delete card:', error)
      toast.error('Failed to delete card')
      // Revert optimistic update on error
      if (currentBoard?.id) {
        loadBoardData(currentBoard.id)
      }
    }
  }, [selectedCard, currentBoard?.id])

  const handleOpenSubBoard = async (card: CardType) => {
    try {
      let subBoard = card.childBoard
      
      // If card doesn't have a sub-board, create one
      if (!subBoard) {
        const response = await fetch('/api/boards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: `${card.title} - Details`,
            parentCard: card.id 
          }),
        })
        
        if (response.ok) {
          const newBoard = await response.json()
          
          // Link the card to the new sub-board
          await handleCardUpdate(card.id, { childBoardId: newBoard.id })
          
          subBoard = { id: newBoard.id, title: newBoard.title }
        }
      }
      
      if (subBoard) {
        const response = await fetch(`/api/boards/${subBoard.id}`)
        if (response.ok) {
          const boardData = await response.json()
          setCurrentBoard(boardData)
          setBoardHierarchy(prev => [...prev, boardData])
        }
      }
    } catch (error) {
      console.error('Failed to open sub-board:', error)
    }
  }

  const handleNavigateToBoardFromBreadcrumb = (board: BoardType) => {
    setCurrentBoard(board)
    const boardIndex = boardHierarchy.findIndex(b => b.id === board.id)
    if (boardIndex >= 0) {
      setBoardHierarchy(prev => prev.slice(0, boardIndex + 1))
    }
  }

  const handleBoardDelete = useCallback(async (board: BoardType) => {
    try {
      // Delete from server first
      const response = await fetch(`/api/boards/${board.id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        // Remove from boards list
        setBoards(prev => prev.filter(b => b.id !== board.id))
        
        toast.success('Board deleted successfully')
        
        // Navigate to parent board or root
        const currentIndex = boardHierarchy.findIndex(b => b.id === board.id)
        if (currentIndex > 0) {
          // Navigate to parent board
          const parentBoard = boardHierarchy[currentIndex - 1]
          setCurrentBoard(parentBoard)
          setBoardHierarchy(boardHierarchy.slice(0, currentIndex))
          loadBoardData(parentBoard.id)
        } else {
          // Navigate back to root (board list)
          setCurrentBoard(null)
          setBoardHierarchy([])
        }
      } else {
        toast.error('Failed to delete board')
      }
    } catch (error) {
      console.error('Failed to delete board:', error)
      toast.error('Failed to delete board')
    }
  }, [boardHierarchy])

  const handleCreateCard = async (x: number, y: number) => {
    if (!currentBoard) return

    try {
      const response = await fetch('/api/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardId: currentBoard.id,
          title: 'New Card',
          body: '',
          x,
          y,
          w: 200,
          h: 150,
          z: (currentBoard.cards?.length || 0) + 1,
        }),
      })
      
      if (response.ok) {
        const newCard = await response.json()
        setCurrentBoard(prev => {
          if (!prev) return prev
          return {
            ...prev,
            cards: [...(prev.cards || []), newCard]
          }
        })
        
        // Auto-select and edit the new card
        setSelectedCard(newCard)
        setIsEditing(true)
      }
    } catch (error) {
      console.error('Failed to create card:', error)
    }
  }

  const handleCloseEditor = () => {
    setIsEditing(false)
  }

  return (
    <div className="h-screen w-screen flex bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        boards={boards}
        currentBoard={currentBoard}
        onSwitchBoard={handleSwitchBoard}
        onCreateBoard={handleCreateBoard}
        onDeleteBoard={handleBoardDelete}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Breadcrumbs */}
        <Breadcrumbs
          boardHierarchy={boardHierarchy}
          onNavigate={handleNavigateToBoardFromBreadcrumb}
          onDelete={handleBoardDelete}
        />
        
        {/* Toolbar */}
        <Toolbar
          currentBoard={currentBoard}
          selectedCard={selectedCard}
          onCreateCard={() => {
            // Create card in center of viewport
            if (currentBoard) {
              handleCreateCard(400, 300)
            }
          }}
        />
        
        {/* Board View */}
        <div className="flex-1 relative">
          {currentBoard && !isLoading ? (
            <BoardView
              board={currentBoard}
              onCardSelect={handleCardSelect}
              onCardEdit={handleCardEdit}
              onCardDelete={handleCardDelete}
              onCardUpdate={handleCardUpdate}
              onCreateCard={handleCreateCard}
              onOpenSubBoard={handleOpenSubBoard}
              selectedCardId={selectedCard?.id}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500 text-center">
                {isLoading ? (
                  <div className="space-y-2">
                    <div className="animate-spin h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                    <p>Loading board...</p>
                  </div>
                ) : !currentBoard ? (
                  <div className="space-y-2">
                    <p>No board selected</p>
                    <p className="text-sm">Create a board or select one from the sidebar</p>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Card Editor Modal */}
      {isEditing && selectedCard && (
        <CardEditor
          card={selectedCard}
          onSave={(updates: Partial<CardType>) => {
            handleCardUpdate(selectedCard.id, updates)
            setIsEditing(false)
          }}
          onClose={handleCloseEditor}
        />
      )}
    </div>
  )
}
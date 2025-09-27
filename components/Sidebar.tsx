'use client'

import React, { useState } from 'react'
import { toast } from 'sonner'
import { Board as BoardType } from '@/types'

interface SidebarProps {
  boards: BoardType[]
  currentBoard: BoardType | null
  onSwitchBoard: (board: BoardType) => void
  onCreateBoard: (title: string) => void
  onDeleteBoard: (board: BoardType) => void
}

export function Sidebar({ boards, currentBoard, onSwitchBoard, onCreateBoard, onDeleteBoard }: SidebarProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [newBoardTitle, setNewBoardTitle] = useState('')
  const [isCollapsed, setIsCollapsed] = useState(false)

  const handleCreateBoard = () => {
    if (newBoardTitle.trim()) {
      onCreateBoard(newBoardTitle.trim())
      setNewBoardTitle('')
      setIsCreating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateBoard()
    } else if (e.key === 'Escape') {
      setIsCreating(false)
      setNewBoardTitle('')
    }
  }

  const handleDeleteBoard = (e: React.MouseEvent, board: BoardType) => {
    e.stopPropagation() // Prevent triggering the board switch
    
    toast.custom((t) => (
      <div className="bg-white border border-red-200 rounded-lg p-4 shadow-lg max-w-md">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.312 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-gray-900 mb-1">Delete Board</h3>
            <p className="text-sm text-gray-600 mb-3">
              Are you sure you want to delete &ldquo;<span className="font-medium">{board.title}</span>&rdquo;? 
              This will also delete all cards and sub-boards within it. This action cannot be undone.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  onDeleteBoard(board)
                  toast.dismiss(t)
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
              >
                Delete Board
              </button>
              <button
                onClick={() => toast.dismiss(t)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1.5 rounded text-sm font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    ), {
      duration: Infinity,
      position: 'top-center',
    })
  }

  return (
    <>
      {/* Sidebar */}
      <div className={`bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          {!isCollapsed && (
            <h1 className="text-lg font-semibold text-gray-900">Pinboard</h1>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded hover:bg-gray-100"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg 
              className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>

        {!isCollapsed && (
          <>
            {/* Create Board Button */}
            <div className="p-4 border-b border-gray-200">
              {!isCreating ? (
                <button
                  onClick={() => setIsCreating(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-medium flex items-center justify-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>New Board</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={newBoardTitle}
                    onChange={(e) => setNewBoardTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Board title..."
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={handleCreateBoard}
                      disabled={!newBoardTitle.trim()}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-2 py-1 rounded text-xs"
                    >
                      Create
                    </button>
                    <button
                      onClick={() => {
                        setIsCreating(false)
                        setNewBoardTitle('')
                      }}
                      className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-2 py-1 rounded text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Boards List */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-2 space-y-1">
                {boards.map((board) => (
                  <div
                    key={board.id}
                    className={`relative group rounded-lg transition-colors ${
                      currentBoard?.id === board.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => onSwitchBoard(board)}
                      className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${
                        currentBoard?.id === board.id
                          ? 'text-blue-700'
                          : 'text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0 pr-2">
                          <div className="font-medium truncate">{board.title}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {board._count?.cards || 0} cards
                          </div>
                        </div>
                        {currentBoard?.id === board.id && (
                          <div className="flex-shrink-0">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                          </div>
                        )}
                      </div>
                    </button>
                    
                    {/* Delete Button */}
                    <button
                      onClick={(e) => handleDeleteBoard(e, board)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 rounded p-1 transition-all duration-200"
                      title="Delete board"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200">
              <div className="text-xs text-gray-500 space-y-1">
                <div>Double-click empty space to create cards</div>
                <div>Double-click cards to edit</div>
                <div>Scroll to zoom, drag to pan</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Collapsed Sidebar Content */}
      {isCollapsed && (
        <div className="absolute left-16 top-0 z-50 bg-white border border-gray-200 rounded-r shadow-lg opacity-0 pointer-events-none hover:opacity-100 hover:pointer-events-auto transition-opacity duration-200">
          <div className="p-2 w-48">
            <h2 className="font-medium text-gray-900 mb-2">Boards</h2>
            <div className="space-y-1">
              {boards.slice(0, 5).map((board) => (
                <div
                  key={board.id}
                  className="relative group"
                >
                  <button
                    onClick={() => onSwitchBoard(board)}
                    className={`w-full text-left p-2 rounded text-sm pr-6 ${
                      currentBoard?.id === board.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="truncate">{board.title}</div>
                  </button>
                  
                  {/* Delete Button for collapsed view */}
                  <button
                    onClick={(e) => handleDeleteBoard(e, board)}
                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 rounded p-0.5 transition-all duration-200"
                    title="Delete board"
                  >
                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
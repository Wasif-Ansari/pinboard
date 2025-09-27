'use client'

import React from 'react'
import { toast } from 'sonner'
import { Board as BoardType } from '@/types'

interface BreadcrumbsProps {
  boardHierarchy: BoardType[]
  onNavigate: (board: BoardType) => void
  onDelete?: (board: BoardType) => void
}

export function Breadcrumbs({ boardHierarchy, onNavigate, onDelete }: BreadcrumbsProps) {
  if (boardHierarchy.length <= 1) return null

  return (
    <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
      <div className="flex items-center justify-between">
        <nav className="flex items-center space-x-2 text-sm">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
          </svg>
          
          {boardHierarchy.map((board, index) => (
            <React.Fragment key={board.id}>
              {index > 0 && (
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
              
              <button
                onClick={() => onNavigate(board)}
                className={`hover:text-blue-600 transition-colors ${
                  index === boardHierarchy.length - 1
                    ? 'text-gray-900 font-medium cursor-default'
                    : 'text-gray-600 hover:underline'
                }`}
                disabled={index === boardHierarchy.length - 1}
              >
                {board.title}
              </button>
            </React.Fragment>
          ))}
        </nav>
        
        {/* Delete current board button - only show if we have a hierarchy and onDelete is provided */}
        {boardHierarchy.length > 0 && onDelete && (
          <button
            onClick={() => {
              const currentBoard = boardHierarchy[boardHierarchy.length - 1]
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
                        Are you sure you want to delete &ldquo;<span className="font-medium">{currentBoard.title}</span>&rdquo;? 
                        This will also delete all cards and sub-boards within it. This action cannot be undone.
                      </p>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            onDelete(currentBoard)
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
            }}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded p-1 transition-colors"
            title="Delete board"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
'use client'

import React from 'react'
import { Board as BoardType, Card as CardType } from '@/types'

interface ToolbarProps {
  currentBoard: BoardType | null
  selectedCard: CardType | null
  onCreateCard: () => void
}

export function Toolbar({ currentBoard, selectedCard, onCreateCard }: ToolbarProps) {
  const handleExportBoard = () => {
    if (!currentBoard) return

    const exportData = {
      board: {
        id: currentBoard.id,
        title: currentBoard.title,
        cards: currentBoard.cards?.map(card => ({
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

    const dataStr = JSON.stringify(exportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `${currentBoard.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_export.json`
    link.click()
    
    URL.revokeObjectURL(url)
  }

  const handleImportBoard = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const importData = JSON.parse(e.target?.result as string)
          console.log('Import data:', importData)
          // TODO: Implement import functionality
          alert('Import functionality coming soon!')
        } catch (error) {
          console.error('Failed to parse import file:', error)
          alert('Invalid file format')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
      {/* Left side - Board info */}
      <div className="flex items-center space-x-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {currentBoard?.title || 'No board selected'}
          </h2>
          {currentBoard && (
            <div className="text-xs text-gray-500">
              {currentBoard.cards?.length || 0} cards
            </div>
          )}
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center space-x-2">
        {/* Create Card Button */}
        <button
          onClick={onCreateCard}
          disabled={!currentBoard}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-3 py-2 rounded text-sm font-medium flex items-center space-x-2"
          title="Create new card"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Card</span>
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-300"></div>

        {/* Export Button */}
        <button
          onClick={handleExportBoard}
          disabled={!currentBoard}
          className="bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 text-gray-700 px-3 py-2 rounded text-sm font-medium flex items-center space-x-2"
          title="Export board as JSON"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>Export</span>
        </button>

        {/* Import Button */}
        <button
          onClick={handleImportBoard}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm font-medium flex items-center space-x-2"
          title="Import board from JSON"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
          </svg>
          <span>Import</span>
        </button>

        {/* Selected Card Info */}
        {selectedCard && (
          <>
            <div className="w-px h-6 bg-gray-300"></div>
            <div className="text-sm text-gray-600">
              Selected: <span className="font-medium">{selectedCard.title}</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
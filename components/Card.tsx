'use client'

import React, { useState, useRef, useCallback } from 'react'
import { toast } from 'sonner'
import { Card as CardType } from '@/types'

interface CardProps {
  card: CardType
  isSelected: boolean
  scale: number
  onSelect: () => void
  onEdit: () => void
  onDelete: () => void
  onDrag: (cardId: string, deltaX: number, deltaY: number) => void
  onResize: (cardId: string, newWidth: number, newHeight: number) => void
  onOpenSubBoard?: (card: CardType) => void
}

export function Card({ card, isSelected, scale, onSelect, onEdit, onDelete, onDrag, onResize, onOpenSubBoard }: CardProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const [resizeOffset, setResizeOffset] = useState({ width: 0, height: 0 })
  const cardRef = useRef<HTMLDivElement>(null)
  const dragAccumulator = useRef({ x: 0, y: 0 })
  const resizeAccumulator = useRef({ width: 0, height: 0 })

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.stopPropagation()
    
    // Select the card
    onSelect()
    
    // Start dragging
    setIsDragging(true)
    setDragStart({ x: e.clientX, y: e.clientY })
    setDragOffset({ x: 0, y: 0 })
    dragAccumulator.current = { x: 0, y: 0 }
    
    // Capture pointer
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }, [onSelect])

  const handleResizePointerDown = useCallback((e: React.PointerEvent) => {
    e.stopPropagation()
    
    // Select the card
    onSelect()
    
    // Start resizing
    setIsResizing(true)
    setResizeStart({ 
      x: e.clientX, 
      y: e.clientY, 
      width: card.w, 
      height: card.h 
    })
    setResizeOffset({ width: 0, height: 0 })
    resizeAccumulator.current = { width: card.w, height: card.h }
    
    // Capture pointer
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }, [onSelect, card.w, card.h])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (isDragging) {
      e.stopPropagation()
      
      const deltaX = e.clientX - dragStart.x
      const deltaY = e.clientY - dragStart.y
      
      // Update visual offset immediately for smooth movement
      setDragOffset({ x: deltaX, y: deltaY })
      
      // Accumulate small movements and send larger updates to reduce API calls
      dragAccumulator.current.x += deltaX - dragAccumulator.current.x
      dragAccumulator.current.y += deltaY - dragAccumulator.current.y
      
      // Only send updates every 5px of movement for smoother flow with fewer API calls
      if (Math.abs(dragAccumulator.current.x) > 5 || Math.abs(dragAccumulator.current.y) > 5) {
        onDrag(card.id, dragAccumulator.current.x, dragAccumulator.current.y)
        dragAccumulator.current = { x: 0, y: 0 }
        setDragStart({ x: e.clientX, y: e.clientY })
        setDragOffset({ x: 0, y: 0 })
      }
    } else if (isResizing) {
      e.stopPropagation()
      
      const deltaX = (e.clientX - resizeStart.x) / scale
      const deltaY = (e.clientY - resizeStart.y) / scale
      
      const newWidth = Math.max(100, resizeStart.width + deltaX) // Minimum width of 100px
      const newHeight = Math.max(80, resizeStart.height + deltaY) // Minimum height of 80px
      
      // Update visual offset immediately for smooth resizing
      setResizeOffset({ width: newWidth - card.w, height: newHeight - card.h })
      
      // Accumulate resize changes
      resizeAccumulator.current = { width: newWidth, height: newHeight }
      
      // Send resize updates less frequently for smoother performance
      if (Math.abs(newWidth - card.w) > 10 || Math.abs(newHeight - card.h) > 10) {
        onResize(card.id, newWidth, newHeight)
        setResizeOffset({ width: 0, height: 0 })
      }
    }
  }, [isDragging, isResizing, dragStart, resizeStart, card.id, card.w, card.h, onDrag, onResize, scale])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (isDragging) {
      e.stopPropagation()
      
      // Send final position update with any remaining accumulated movement
      if (dragAccumulator.current.x !== 0 || dragAccumulator.current.y !== 0) {
        onDrag(card.id, dragAccumulator.current.x, dragAccumulator.current.y)
      }
      
      setIsDragging(false)
      setDragOffset({ x: 0, y: 0 })
      dragAccumulator.current = { x: 0, y: 0 }
    } else if (isResizing) {
      e.stopPropagation()
      
      // Send final resize update
      if (resizeAccumulator.current.width !== card.w || resizeAccumulator.current.height !== card.h) {
        onResize(card.id, resizeAccumulator.current.width, resizeAccumulator.current.height)
      }
      
      setIsResizing(false)
      setResizeOffset({ width: 0, height: 0 })
    }
  }, [isDragging, isResizing, card.id, card.w, card.h, onDrag, onResize])

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    
    if (card.childBoard && onOpenSubBoard) {
      // Open existing sub-board
      onOpenSubBoard(card)
    } else {
      // Edit the card
      onEdit()
    }
  }, [card, onEdit, onOpenSubBoard])

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect()
  }, [onSelect])

  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    
    toast.custom((t) => (
      <div className="bg-white border border-red-200 rounded-lg p-4 shadow-lg max-w-md">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.312 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-gray-900 mb-1">Delete Card</h3>
            <p className="text-sm text-gray-600 mb-3">
              Are you sure you want to delete &ldquo;<span className="font-medium">{card.title}</span>&rdquo;? This action cannot be undone.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  onDelete()
                  toast.dismiss(t)
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
              >
                Delete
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
  }, [onDelete, card.title])

  return (
    <div
      ref={cardRef}
      className={`
        absolute bg-white border-2 border-gray-200 rounded-lg shadow-lg select-none
        ${isDragging ? 'cursor-move' : isResizing ? 'cursor-se-resize' : 'cursor-move'}
        ${isDragging ? 'transition-none opacity-95 shadow-2xl z-50 scale-105 border-blue-300' : 'transition-all duration-300 ease-out hover:scale-102 hover:shadow-xl'}
        ${isResizing ? 'transition-none border-green-300 shadow-xl' : ''}
        ${isSelected ? 'ring-2 ring-blue-500 shadow-xl border-blue-400' : 'hover:shadow-xl hover:border-gray-300'}
      `}
      style={{
        width: card.w + resizeOffset.width,
        height: card.h + resizeOffset.height,
        fontSize: `${Math.max(12, 14 * scale)}px`,
        transform: isDragging 
          ? `translate(${dragOffset.x / scale}px, ${dragOffset.y / scale}px) scale(1.05)` 
          : isResizing
          ? 'scale(1.02)'
          : 'none',
        willChange: isDragging || isResizing ? 'transform' : 'auto',
        backdropFilter: 'blur(1px)', // Subtle blur effect to improve readability
        backgroundColor: 'rgba(255, 255, 255, 0.95)', // Slightly transparent to blend with video
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDoubleClick={handleDoubleClick}
      onClick={handleClick}
    >
      {/* Card Header */}
      <div className="p-2 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-gray-900 truncate text-sm flex-1">
            {card.title}
          </h3>
          <div className="flex items-center space-x-1 ml-2">
            {isSelected && (
              <button
                onClick={handleDelete}
                className="w-4 h-4 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors flex items-center justify-center"
                title="Delete card"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
            {card.childBoard && (
              <div className="flex-shrink-0">
                <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-2 flex-1 overflow-hidden">
        {card.body && (
          <div className="text-xs text-gray-700 whitespace-pre-wrap break-words">
            {card.body}
          </div>
        )}
        
        {/* Attachments Preview */}
        {card.attachments && card.attachments.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {card.attachments.slice(0, 3).map((attachment) => (
              <div
                key={attachment.id}
                className="flex-shrink-0"
              >
                {attachment.mime.startsWith('image/') ? (
                  <img
                    src={attachment.url}
                    alt={attachment.filename}
                    className="w-8 h-8 object-cover rounded border"
                  />
                ) : (
                  <div className="w-8 h-8 bg-gray-100 rounded border flex items-center justify-center">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
            {card.attachments.length > 3 && (
              <div className="w-8 h-8 bg-gray-50 rounded border flex items-center justify-center text-xs text-gray-500">
                +{card.attachments.length - 3}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Resize Handle */}
      {isSelected && (
        <div 
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-blue-400 hover:bg-blue-500 rounded-tl-lg border-2 border-white shadow-sm transition-colors"
          onPointerDown={handleResizePointerDown}
          style={{
            transform: 'translate(2px, 2px)', // Slightly outside the card
          }}
        >
          <svg className="w-2 h-2 text-white absolute top-0.5 left-0.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M22 22H20V20H22V22ZM22 18H20V16H22V18ZM18 22H16V20H18V22ZM18 18H16V16H18V18ZM14 22H12V20H14V22Z"/>
          </svg>
        </div>
      )}
    </div>
  )
}
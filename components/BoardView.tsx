'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { Board as BoardType, Card as CardType, ViewportState, DragState } from '@/types'
import { Card } from './Card'

interface BoardViewProps {
  board: BoardType
  onCardSelect: (card: CardType) => void
  onCardEdit: (card: CardType) => void
  onCardDelete: (cardId: string) => void
  onCardUpdate: (cardId: string, updates: Partial<CardType>) => void
  onCreateCard: (x: number, y: number) => void
  onOpenSubBoard?: (card: CardType) => void
  selectedCardId?: string
}

export function BoardView({
  board,
  onCardSelect,
  onCardEdit,
  onCardDelete,
  onCardUpdate,
  onCreateCard,
  onOpenSubBoard,
  selectedCardId
}: BoardViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [viewport, setViewport] = useState<ViewportState>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  })
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragType: null,
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
  })

  // Convert screen coordinates to board coordinates
  const screenToBoard = useCallback((screenX: number, screenY: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    
    const x = (screenX - rect.left - viewport.offsetX) / viewport.scale
    const y = (screenY - rect.top - viewport.offsetY) / viewport.scale
    return { x, y }
  }, [viewport])

  // Convert board coordinates to screen coordinates
  const boardToScreen = useCallback((boardX: number, boardY: number) => {
    return {
      x: boardX * viewport.scale + viewport.offsetX,
      y: boardY * viewport.scale + viewport.offsetY,
    }
  }, [viewport])

  // Handle mouse wheel for zooming
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    
    const deltaScale = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.max(0.1, Math.min(3, viewport.scale * deltaScale))
    
    // Zoom towards mouse position
    const scaleRatio = newScale / viewport.scale
    const newOffsetX = mouseX - (mouseX - viewport.offsetX) * scaleRatio
    const newOffsetY = mouseY - (mouseY - viewport.offsetY) * scaleRatio
    
    setViewport({
      scale: newScale,
      offsetX: newOffsetX,
      offsetY: newOffsetY,
    })
  }, [viewport])

  // Handle board panning
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const target = e.target as HTMLElement
    
    // Only start board pan if clicking on empty space
    if (target.closest('.board-card')) return
    
    setDragState({
      isDragging: true,
      dragType: 'board',
      startX: e.clientX,
      startY: e.clientY,
      initialX: viewport.offsetX,
      initialY: viewport.offsetY,
    })
    
    // Capture pointer for smooth dragging
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }, [viewport])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragState.isDragging) return
    
    if (dragState.dragType === 'board') {
      const deltaX = e.clientX - dragState.startX
      const deltaY = e.clientY - dragState.startY
      
      setViewport(prev => ({
        ...prev,
        offsetX: dragState.initialX + deltaX,
        offsetY: dragState.initialY + deltaY,
      }))
    }
  }, [dragState])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (dragState.isDragging && dragState.dragType === 'board') {
      setDragState({
        isDragging: false,
        dragType: null,
        startX: 0,
        startY: 0,
        initialX: 0,
        initialY: 0,
      })
    }
  }, [dragState])

  // Handle double-click to create new card
  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    
    // Only create card if double-clicking on empty space
    if (target.closest('.board-card')) return
    
    const boardCoords = screenToBoard(e.clientX, e.clientY)
    onCreateCard(boardCoords.x, boardCoords.y)
  }, [screenToBoard, onCreateCard])

  // Handle card drag
  const handleCardDrag = useCallback((cardId: string, deltaX: number, deltaY: number) => {
    const card = board.cards?.find(c => c.id === cardId)
    if (!card) return
    
    const newX = card.x + deltaX / viewport.scale
    const newY = card.y + deltaY / viewport.scale
    
    onCardUpdate(cardId, { x: newX, y: newY })
  }, [board.cards, viewport.scale, onCardUpdate])

  const handleCardResize = useCallback((cardId: string, newWidth: number, newHeight: number) => {
    onCardUpdate(cardId, { w: newWidth, h: newHeight })
  }, [onCardUpdate])

  return (
    <div className="relative w-full h-full overflow-hidden bg-gray-900">
      {/* Background Video */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
          isVideoEnabled ? 'opacity-30' : 'opacity-0'
        }`}
        autoPlay
        loop
        muted
        playsInline
        style={{
          zIndex: 0,
        }}
      >
        <source src="/new_bg.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay to ensure card readability */}
      <div 
        className={`absolute inset-0 bg-black pointer-events-none transition-opacity duration-500 ${
          isVideoEnabled ? 'bg-opacity-20' : 'bg-opacity-5'
        }`}
        style={{ zIndex: 1 }}
      />

      {/* Board Canvas */}
      <div
        ref={containerRef}
        className="absolute inset-0 board-container cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        style={{
          touchAction: 'none', // Prevents default touch behaviors
          contain: 'layout style paint', // Optimize rendering performance
          willChange: 'transform', // Hint for GPU acceleration
          zIndex: 2, // Ensure it's above the video
        }}
      >
        {/* Grid background */}
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255, 255, 255, 0.3) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: `${20 * viewport.scale}px ${20 * viewport.scale}px`,
            backgroundPosition: `${viewport.offsetX}px ${viewport.offsetY}px`,
            transform: 'translateZ(0)', // Force GPU acceleration
            zIndex: 3, // Above video and overlay
          }}
        />

        {/* Cards */}
        {board.cards?.map((card) => {
          const screenPos = boardToScreen(card.x, card.y)
          return (
            <div
              key={card.id}
              className="absolute board-card"
              style={{
                left: screenPos.x,
                top: screenPos.y,
                width: card.w * viewport.scale,
                height: card.h * viewport.scale,
                zIndex: card.z + 100, // Higher z-index to ensure cards are above video
                transform: 'translateZ(0)', // Force GPU acceleration for smooth movement
                backfaceVisibility: 'hidden', // Prevent flickering
              }}
            >
              <Card
                card={card}
                isSelected={selectedCardId === card.id}
                scale={viewport.scale}
                onSelect={() => onCardSelect(card)}
                onEdit={() => onCardEdit(card)}
                onDelete={() => onCardDelete(card.id)}
                onDrag={handleCardDrag}
                onResize={handleCardResize}
                onOpenSubBoard={onOpenSubBoard}
              />
            </div>
          )
        })}
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
        <button
          className="bg-white hover:bg-gray-50 border border-gray-300 rounded p-2 shadow-sm"
          onClick={() => setViewport(prev => ({ ...prev, scale: Math.min(3, prev.scale * 1.2) }))}
          title="Zoom In"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
        <button
          className="bg-white hover:bg-gray-50 border border-gray-300 rounded p-2 shadow-sm"
          onClick={() => setViewport(prev => ({ ...prev, scale: Math.max(0.1, prev.scale * 0.8) }))}
          title="Zoom Out"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
          </svg>
        </button>
        <button
          className="bg-white hover:bg-gray-50 border border-gray-300 rounded p-2 shadow-sm"
          onClick={() => setViewport({ scale: 1, offsetX: 0, offsetY: 0 })}
          title="Reset View"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
        <button
          className={`border border-gray-300 rounded p-2 shadow-sm transition-colors ${
            isVideoEnabled 
              ? 'bg-blue-500 hover:bg-blue-600 text-white' 
              : 'bg-white hover:bg-gray-50 text-gray-700'
          }`}
          onClick={() => {
            setIsVideoEnabled(!isVideoEnabled)
            if (videoRef.current) {
              if (isVideoEnabled) {
                videoRef.current.pause()
              } else {
                videoRef.current.play()
              }
            }
          }}
          title={isVideoEnabled ? 'Hide Background Video' : 'Show Background Video'}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </button>
      </div>

      {/* Scale indicator */}
      <div className="absolute top-4 right-4 bg-white border border-gray-300 rounded px-3 py-1 text-sm shadow-sm">
        {Math.round(viewport.scale * 100)}%
      </div>
    </div>
  )
}
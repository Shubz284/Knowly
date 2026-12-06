'use client'

import { useRef, useState } from 'react'
import {
  BlobBurstSticker,
  CuriousGlobeSticker,
  FoldedPaperSticker,
  StarBurstSticker,
} from 'stick-it-up'

interface DraggableStickerProps {
  children: React.ReactNode
  className?: string
  floatDelay?: string
  floatDuration?: string
  popDelay?: string
  rotateClass?: string
}

function DraggableSticker({
  children,
  className = '',
  floatDelay = '0s',
  floatDuration = '6.8s',
  popDelay = '0ms',
  rotateClass = '',
}: DraggableStickerProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragOrigin = useRef<{ startX: number; startY: number; baseX: number; baseY: number } | null>(null)

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseX: offset.x,
      baseY: offset.y,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return
    const dx = e.clientX - dragOrigin.current.startX
    const dy = e.clientY - dragOrigin.current.startY
    setOffset({
      x: dragOrigin.current.baseX + dx,
      y: dragOrigin.current.baseY + dy,
    })
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    dragOrigin.current = null
    setIsDragging(false)
  }

  return (
    <div
      className={`pointer-events-none select-none z-20 ${className}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
    >
      <div
        className={isDragging ? '' : 'sticker-float'}
        style={{ animationDelay: floatDelay, animationDuration: floatDuration }}
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`pointer-events-auto touch-none sticker-pop ${rotateClass} ${
            isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab'
          } transition-transform duration-150`}
          style={{ animationDelay: popDelay }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export function HeroStickers() {
  return (
    <div aria-hidden="true" className="hidden md:block">
      <DraggableSticker
        className="absolute top-6 left-4 lg:left-12"
        floatDelay="0s"
        floatDuration="6.8s"
        rotateClass="-rotate-12"
      >
        <FoldedPaperSticker size={76} peel />
      </DraggableSticker>

      <DraggableSticker
        className="absolute top-10 right-4 lg:right-12"
        floatDelay="1.2s"
        floatDuration="7.4s"
        popDelay="100ms"
        rotateClass="rotate-12"
      >
        <CuriousGlobeSticker size={68} peel />
      </DraggableSticker>

      <DraggableSticker
        className="absolute top-56 left-8 lg:left-20"
        floatDelay="2.1s"
        floatDuration="6.2s"
        popDelay="180ms"
        rotateClass="rotate-6"
      >
        <StarBurstSticker size={64} peel />
      </DraggableSticker>

      <DraggableSticker
        className="absolute top-52 right-8 lg:right-20"
        floatDelay="0.7s"
        floatDuration="7.0s"
        popDelay="240ms"
        rotateClass="-rotate-6"
      >
        <BlobBurstSticker size={68} peel />
      </DraggableSticker>
    </div>
  )
}

export function CtaSticker() {
  return (
    <div aria-hidden="true" className="hidden md:block">
      <DraggableSticker
        className="absolute -top-8 -right-4"
        floatDelay="0.8s"
        floatDuration="7.5s"
        rotateClass="-rotate-6"
      >
        <FoldedPaperSticker size={64} peel />
      </DraggableSticker>
    </div>
  )
}

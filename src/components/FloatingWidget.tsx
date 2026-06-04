import { useState, useRef, useCallback, useEffect } from 'react'
import PromptInterface from './PromptInterface'

export default function FloatingWidget() {
  const [expanded, setExpanded] = useState(false)
  const [panelVisible, setPanelVisible] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [pulse, setPulse] = useState(false)

  const hasDraggedRef = useRef(false)
  const dragRef = useRef<{ sx: number; sy: number; wx: number; wy: number } | null>(null)

  // Subtle idle pulse on the icon
  useEffect(() => {
    if (expanded) return
    const id = setInterval(() => {
      setPulse((p) => !p)
    }, 3000)
    return () => clearInterval(id)
  }, [expanded])

  // Global mouse move/up for icon drag
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current) return
      const dx = e.screenX - dragRef.current.sx
      const dy = e.screenY - dragRef.current.sy
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        if (!hasDraggedRef.current) {
          hasDraggedRef.current = true
          setIsDragging(true)
        }
        window.electronAPI?.moveWindow(dragRef.current.wx + dx, dragRef.current.wy + dy)
      }
    }
    const onUp = () => {
      dragRef.current = null
      setTimeout(() => setIsDragging(false), 60)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
  }, [])

  const handleIconMouseDown = useCallback((e: React.MouseEvent) => {
    if (expanded) return
    e.preventDefault()
    hasDraggedRef.current = false
    dragRef.current = { sx: e.screenX, sy: e.screenY, wx: window.screenX, wy: window.screenY }
  }, [expanded])

  const handleIconClick = useCallback(() => {
    if (hasDraggedRef.current || isDragging) return
    expand()
  }, [isDragging])

  const expand = () => {
    setExpanded(true)
    window.electronAPI?.expandWidget()
    // Slight delay so window resize completes before showing panel
    setTimeout(() => setPanelVisible(true), 120)
  }

  const collapse = useCallback(() => {
    setPanelVisible(false)
    setTimeout(() => {
      setExpanded(false)
      window.electronAPI?.collapseWidget()
    }, 200)
  }, [])

  return (
    <div className="w-screen h-screen bg-transparent overflow-hidden flex items-end justify-end">
      {/* Floating icon — only shown when collapsed */}
      {!expanded && (
        <div
          className="relative flex-shrink-0"
          style={{ width: 72, height: 72 }}
          onMouseDown={handleIconMouseDown}
          onClick={handleIconClick}
        >
          {/* Outer glow ring */}
          <div
            className="absolute inset-0 rounded-full transition-opacity duration-1000"
            style={{
              background: 'radial-gradient(circle, rgba(181,147,90,0.25) 0%, transparent 70%)',
              opacity: pulse ? 0.8 : 0.3,
              transform: 'scale(1.3)',
            }}
          />

          {/* Main button */}
          <div
            className="absolute inset-0 rounded-full flex items-center justify-center select-none transition-transform duration-150"
            style={{
              background: 'radial-gradient(circle at 38% 32%, #e8cb8a, #b5935a 55%, #7a6030)',
              boxShadow: '0 4px 20px rgba(181,147,90,0.45), 0 2px 6px rgba(0,0,0,0.5)',
              transform: isDragging ? 'scale(0.93)' : 'scale(1)',
              cursor: isDragging ? 'grabbing' : 'pointer',
            }}
          >
            <span
              style={{
                fontSize: 26,
                color: '#1a1200',
                fontWeight: 800,
                lineHeight: 1,
                userSelect: 'none',
                pointerEvents: 'none',
              }}
            >
              ✦
            </span>
          </div>

          {/* Drag hint tooltip */}
          <div
            className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap pointer-events-none transition-opacity duration-300"
            style={{
              background: 'rgba(0,0,0,0.7)',
              color: '#888',
              opacity: isDragging ? 1 : 0,
            }}
          >
            drag to reposition
          </div>
        </div>
      )}

      {/* Expanded panel */}
      {expanded && (
        <div
          className="w-full h-full transition-all duration-200"
          style={{
            opacity: panelVisible ? 1 : 0,
            transform: panelVisible ? 'scale(1) translateY(0)' : 'scale(0.96) translateY(8px)',
          }}
        >
          <PromptInterface onClose={collapse} />
        </div>
      )}
    </div>
  )
}

import { useState, useRef, useCallback, useEffect } from 'react'
import { analyzePrompt, engineerPrompt, type PromptAnalysis } from '../lib/promptEngine'

const TOTAL_DOTS = 6

interface Props {
  onClose: () => void
}

export default function PromptInterface({ onClose }: Props) {
  const [input, setInput] = useState('')
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Header drag
  const dragRef = useRef<{ sx: number; sy: number; wx: number; wy: number } | null>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  useEffect(() => {
    setAnalysis(input.trim() ? analyzePrompt(input) : null)
  }, [input])

  const handleSubmit = useCallback(() => {
    if (!input.trim() || isProcessing) return
    setIsProcessing(true)
    // Tiny deliberate delay for perceived processing (computation is instant)
    setTimeout(() => {
      const { structured } = engineerPrompt(input)
      setResult(structured)
      setIsProcessing(false)
    }, 280)
  }, [input, isProcessing])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
    if (e.key === 'Escape') onClose()
  }

  const handleCopy = () => {
    if (!result) return
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleReset = () => {
    setResult(null)
    setInput('')
    setTimeout(() => textareaRef.current?.focus(), 50)
  }

  // Header drag handlers
  const handleHeaderMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    dragRef.current = { sx: e.screenX, sy: e.screenY, wx: window.screenX, wy: window.screenY }
  }, [])

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current) return
      const dx = e.screenX - dragRef.current.sx
      const dy = e.screenY - dragRef.current.sy
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        window.electronAPI?.moveWindow(dragRef.current.wx + dx, dragRef.current.wy + dy)
      }
    }
    const onUp = () => { dragRef.current = null }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
  }, [])

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden rounded-2xl"
      style={{
        background: 'linear-gradient(160deg, #121212 0%, #0d0d0d 100%)',
        border: '1px solid rgba(181,147,90,0.22)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04) inset',
      }}
    >
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0 cursor-move select-none"
        style={{ background: 'rgba(181,147,90,0.06)', borderBottom: '1px solid rgba(181,147,90,0.1)' }}
        onMouseDown={handleHeaderMouseDown}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="text-sm font-bold tracking-[1.4px] uppercase"
            style={{ color: '#d4b277' }}
          >
            PromptForge
          </span>
          <span
            className="text-[9px] px-1.5 py-0.5 rounded font-bold tracking-[1.2px]"
            style={{
              background: 'rgba(196,84,84,0.18)',
              color: '#c45454',
              border: '1px solid rgba(196,84,84,0.35)',
            }}
          >
            BETA
          </span>
        </div>
        <button
          className="w-6 h-6 flex items-center justify-center rounded text-xs transition-all"
          style={{ color: '#6a6a6a' }}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={onClose}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#efefef')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#6a6a6a')}
        >
          ✕
        </button>
      </div>

      {/* ── Complexity meter ─────────────────────────────────────────────── */}
      <div
        className="px-4 py-2 flex items-center gap-3 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(181,147,90,0.07)', minHeight: '36px' }}
      >
        {analysis ? (
          <>
            <div className="flex gap-1 items-center">
              {Array.from({ length: TOTAL_DOTS }).map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full transition-all duration-300"
                  style={{
                    background: i < analysis.dots ? analysis.color : 'rgba(255,255,255,0.08)',
                    boxShadow: i < analysis.dots ? `0 0 5px ${analysis.color}88` : 'none',
                  }}
                />
              ))}
            </div>
            <span className="text-[11px] font-bold tracking-widest" style={{ color: analysis.color }}>
              {analysis.levelLabel.toUpperCase()}
            </span>
            <span className="text-[11px]" style={{ color: '#555' }}>—</span>
            <span className="text-[11px]" style={{ color: '#666' }}>{analysis.description}</span>
          </>
        ) : (
          <span className="text-[11px]" style={{ color: '#444' }}>
            Type below · complexity auto-detects as you type
          </span>
        )}
      </div>

      {/* ── Input area ───────────────────────────────────────────────────── */}
      {!result && (
        <div className="px-4 pt-4 pb-0 flex-shrink-0">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              'What do you want from the AI?\n\ne.g. "best ideas for selling toothpaste"\nor "outline and build a complete task manager app"'
            }
            className="w-full bg-transparent outline-none resize-none leading-relaxed"
            rows={5}
            style={{
              color: '#e8e8e8',
              fontSize: '13px',
              fontFamily: 'DM Sans, sans-serif',
              caretColor: '#d4b277',
            }}
          />
        </div>
      )}

      {/* ── Submit button ────────────────────────────────────────────────── */}
      {!result && (
        <div className="px-4 py-3 flex-shrink-0">
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isProcessing}
            className="w-full py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200"
            style={{
              background:
                input.trim() && !isProcessing
                  ? 'linear-gradient(135deg, #b5935a 0%, #d4b277 100%)'
                  : 'rgba(255,255,255,0.04)',
              color: input.trim() && !isProcessing ? '#060606' : '#555',
              cursor: !input.trim() || isProcessing ? 'not-allowed' : 'pointer',
            }}
          >
            {isProcessing ? (
              <span className="flex items-center justify-center gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-full border-2 animate-spin"
                  style={{ borderColor: '#06060640', borderTopColor: '#060606' }}
                />
                Engineering prompt…
              </span>
            ) : (
              <>
                ⚡ Engineer Prompt
                <span className="ml-2 opacity-50 text-xs">⌘↵</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* ── Result output ────────────────────────────────────────────────── */}
      {result && (
        <>
          <div className="px-4 pt-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest" style={{ color: '#555' }}>
                Engineered Prompt
              </span>
              {analysis && (
                <span className="text-[10px] font-bold tracking-wider" style={{ color: analysis.color }}>
                  · {analysis.levelLabel}
                </span>
              )}
            </div>
            <button
              onClick={handleCopy}
              className="text-xs px-3 py-1 rounded-lg font-medium transition-all duration-200"
              style={{
                background: copied ? 'rgba(90,158,111,0.15)' : 'rgba(181,147,90,0.1)',
                color: copied ? '#5a9e6f' : '#b5935a',
                border: `1px solid ${copied ? 'rgba(90,158,111,0.3)' : 'rgba(181,147,90,0.2)'}`,
              }}
            >
              {copied ? '✓ Copied!' : '⎘ Copy Prompt'}
            </button>
          </div>

          <div
            className="flex-1 overflow-y-auto mx-4 my-2 rounded-xl p-3 min-h-0"
            style={{
              background: 'rgba(0,0,0,0.35)',
              border: '1px solid rgba(181,147,90,0.08)',
            }}
          >
            <pre
              className="whitespace-pre-wrap leading-relaxed"
              style={{
                fontSize: '11.5px',
                fontFamily: 'JetBrains Mono, Fira Code, monospace',
                color: '#c8c8c8',
              }}
            >
              {result}
            </pre>
          </div>

          <div className="px-4 pb-3 flex gap-2 flex-shrink-0">
            <button
              onClick={handleCopy}
              className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{
                background: copied ? 'rgba(90,158,111,0.2)' : 'linear-gradient(135deg, #b5935a 0%, #d4b277 100%)',
                color: copied ? '#5a9e6f' : '#060606',
              }}
            >
              {copied ? '✓ Copied to Clipboard' : '⎘ Copy & Use'}
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl text-xs font-medium transition-all"
              style={{
                background: 'rgba(255,255,255,0.04)',
                color: '#888',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              New
            </button>
          </div>
        </>
      )}
    </div>
  )
}

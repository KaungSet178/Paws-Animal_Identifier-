import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SpeciesDetailCard from './SpeciesDetailCard'

const DRAG_THRESHOLD = 55
const VISIBLE_RADIUS = 2

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export default function SpeciesDetailModal({ speciesList = [], initialKey, onClose }) {
  const list = speciesList.length ? speciesList : initialKey ? [{ key: initialKey }] : []

  const [current, setCurrent] = useState(() => {
    const found = list.findIndex((item) => item.key === initialKey)
    return found < 0 ? 0 : found
  })
  const [drag, setDrag] = useState(0)
  const [dragging, setDragging] = useState(false)
  const dragState = useRef(null)

  const go = useCallback(
    (next) => setCurrent(clamp(next, 0, list.length - 1)),
    [list.length],
  )

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') go(current - 1)
      if (event.key === 'ArrowRight') go(current + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, go, onClose])

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target.closest('button, a')) return
    dragState.current = {
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
      locked: false,
    }
  }

  function handlePointerMove(event) {
    const state = dragState.current
    if (!state) return

    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY

    if (!state.locked) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy)) return
      state.locked = true
      event.currentTarget.setPointerCapture(state.pointerId)
      setDragging(true)
    }

    setDrag(clamp(dx, -220, 220))
  }

  function handlePointerUp() {
    const state = dragState.current
    dragState.current = null
    setDragging(false)
    if (!state?.locked) {
      setDrag(0)
      return
    }
    if (drag <= -DRAG_THRESHOLD) go(current + 1)
    else if (drag >= DRAG_THRESHOLD) go(current - 1)
    setDrag(0)
  }

  if (!list.length) return null

  const start = Math.max(0, current - VISIBLE_RADIUS)
  const end = Math.min(list.length - 1, current + VISIBLE_RADIUS)
  const visibleWindow = []
  for (let i = start; i <= end; i += 1) {
    visibleWindow.push({ item: list[i], index: i, offset: i - current })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="detail-modal-shell"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className={dragging ? 'detail-carousel-stage dragging' : 'detail-carousel-stage'}
          style={{ '--drag': `${drag}px` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {visibleWindow.map(({ item, index, offset }) => {
            const absOffset = Math.abs(offset)
            const roleClass =
              offset === 0 ? 'is-active' : absOffset === 1 ? 'is-near' : 'is-far'

            return (
              <div
                key={item.key}
                className={`detail-carousel-slot ${roleClass}`}
                style={{ '--offset': offset }}
                onClick={offset !== 0 ? () => go(index) : undefined}
              >
                <SpeciesDetailCard
                  species={item}
                  shouldLoad={absOffset <= 1}
                  onClose={offset === 0 ? onClose : undefined}
                />
              </div>
            )
          })}
        </div>

        {list.length > 1 && (
          <div className="detail-carousel-nav">
            <button
              type="button"
              className="detail-carousel-arrow"
              onClick={() => go(current - 1)}
              disabled={current === 0}
              aria-label="Previous species"
            >
              <ChevronLeft size={20} />
            </button>

            <span className="detail-carousel-counter" aria-live="polite">
              {current + 1} / {list.length}
            </span>

            <button
              type="button"
              className="detail-carousel-arrow"
              onClick={() => go(current + 1)}
              disabled={current === list.length - 1}
              aria-label="Next species"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

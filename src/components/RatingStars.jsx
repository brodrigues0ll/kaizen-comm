'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const SIZE_CLASSES = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
}

function StarIcon({ filled, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
    </svg>
  )
}

export function RatingStars({
  value,
  onChange,
  readonly = false,
  labels,
  size = 'md',
}) {
  const [hovered, setHovered] = useState(null)

  const displayValue = readonly ? value : (hovered ?? value)
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md

  const activeLabel =
    labels && displayValue >= 1 && displayValue <= 5
      ? labels[displayValue - 1]
      : null

  return (
    <div className="flex flex-col items-start gap-1">
      <div
        className="flex items-center gap-0.5"
        role={readonly ? undefined : 'radiogroup'}
        aria-label="Avaliacao de satisfacao"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= displayValue
          if (readonly) {
            return (
              <span
                key={star}
                className={cn(
                  'flex items-center justify-center',
                  filled ? 'text-amber-400' : 'text-zinc-600',
                )}
              >
                <StarIcon filled={filled} className={sizeClass} />
              </span>
            )
          }
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={labels ? labels[star - 1] : `${star} estrela${star > 1 ? 's' : ''}`}
              onClick={() => onChange?.(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(null)}
              className={cn(
                'flex min-h-11 min-w-11 items-center justify-center transition-colors duration-100 cursor-pointer hover:text-amber-300',
                filled ? 'text-amber-400' : 'text-zinc-600',
              )}
            >
              <StarIcon filled={filled} className={sizeClass} />
            </button>
          )
        })}
      </div>

      {activeLabel && (
        <span className="text-xs text-zinc-400 leading-none">{activeLabel}</span>
      )}
    </div>
  )
}

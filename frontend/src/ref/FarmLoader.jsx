import React from 'react'

const LETTERS = ['F', 'A', 'R', 'M', 'F', 'O', 'R', 'U', 'S', '.']

export default function FarmLoader({ label = 'Loading...', compact = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3.5 text-center ${
        compact ? 'py-10' : 'min-h-[220px] py-14'
      }`}
    >
      <div className="flex flex-col items-center gap-2.5">
        <div
          aria-label="FARMFORUS loading"
          className="inline-flex items-center gap-0.5 sm:gap-1 font-display text-2xl sm:text-3xl font-black tracking-[0.06em]"
        >
          {LETTERS.map((char, idx) => {
            const isMiddle = idx >= 4 && idx <= 6
            const isDot = char === '.'
            return (
              <span
                key={`${char}-${idx}`}
                style={{ animationDelay: `${idx * 75}ms` }}
                className={`inline-block animate-bounce ${
                  isDot
                    ? 'text-[#13a171]'
                    : isMiddle
                      ? 'text-[#087c53]'
                      : 'text-[#064e3b]'
                }`}
              >
                {char}
              </span>
            )
          })}
        </div>
        <div className="relative h-1.5 w-44 sm:w-52 overflow-hidden rounded-full bg-[#e7f6ed]">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-[#064e3b] via-[#087c53] to-[#13a171] animate-pulse"
          />
        </div>
      </div>
      {label && (
        <p className="text-xs sm:text-sm font-semibold tracking-tight text-[#52645a]">
          {label}
        </p>
      )}
    </div>
  )
}

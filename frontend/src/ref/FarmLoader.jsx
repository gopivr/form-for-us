import React from 'react'

export default function FarmLoader({ label = 'Loading farmforus...', compact = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-center ${
        compact ? 'py-10' : 'min-h-[220px] py-14'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 -m-2 rounded-full border-2 border-[#c8f1d8] border-t-[#087c53] animate-spin"
        />
        <span className="relative grid size-14 place-items-center rounded-2xl bg-[#087c53] shadow-[0_8px_24px_#087c5338] animate-pulse">
          <img
            src="/farmforus/sprout.svg"
            alt="farmforus loading"
            className="size-8 brightness-0 invert"
            draggable={false}
          />
        </span>
      </div>
      {label && (
        <p className="font-display text-sm font-bold tracking-tight text-[#064e3b] animate-pulse">
          {label}
        </p>
      )}
    </div>
  )
}

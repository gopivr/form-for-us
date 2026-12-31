import React from 'react'

/**
 * Lightweight drop-in replacement for Next.js `next/image` inside Vite + React.
 * Preserves `fill`, `className`, `loading`, `draggable`, and `onError` identically.
 */
export default function Image({
  src,
  alt = '',
  fill = false,
  unoptimized: _unoptimized,
  priority: _priority,
  sizes,
  loading,
  className = '',
  style,
  ...rest
}) {
  const mergedStyle = fill
    ? {
        position: 'absolute',
        height: '100%',
        width: '100%',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        color: 'transparent',
        imageRendering: '-webkit-optimize-contrast',
        ...style,
      }
    : style

  const safeSrc = typeof src === 'string' ? src : src?.url || src?.src || ''
  return (
    <img
      src={safeSrc}
      alt={alt}
      sizes={sizes}
      loading={loading}
      className={className}
      style={mergedStyle}
      {...rest}
    />
  )
}

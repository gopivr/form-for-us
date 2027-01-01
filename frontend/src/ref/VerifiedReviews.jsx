import { useMemo, useState } from 'react'
import { Check, ShieldCheck, Star, X } from 'lucide-react'

function Stars({ rating, size = 15 }) {
  const rounded = Math.round(rating)
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          size={size}
          className={index <= rounded ? 'fill-[#e69a1d] text-[#e69a1d]' : 'fill-[#e5e7eb] text-[#e5e7eb]'}
        />
      ))}
    </span>
  )
}

function initials(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'G'
}

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(value))
  } catch {
    return value
  }
}

export default function VerifiedReviews({
  id = 'reviews',
  kicker = 'Visitor feedback',
  title = 'Verified Customer Reviews',
  initialReviews = [],
  defaultRating = 0,
  defaultName = '',
}) {
  const [reviews, setReviews] = useState(initialReviews)
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [name, setName] = useState(defaultName)
  const [comment, setComment] = useState('')

  const reviewCount = reviews.length
  const averageRating = reviewCount
    ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviewCount
    : defaultRating

  const ratingCounts = useMemo(() => {
    const map = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    reviews.forEach((r) => {
      const key = Math.max(1, Math.min(5, Math.round(Number(r.rating || 5))))
      map[key] += 1
    })
    return map
  }, [reviews])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (comment.trim().length < 8) return
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: name.trim() || 'Verified Visitor',
        rating,
        date: new Date().toISOString().slice(0, 10),
        comment: comment.trim(),
        verified: true,
      },
      ...prev,
    ])
    setComment('')
    setRating(5)
    setOpen(false)
  }

  return (
    <section id={id} className="mt-9 scroll-mt-28">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-extrabold tracking-[.14em] text-[#059669] uppercase">
            <span className="size-1.5 rounded-full bg-[#10B981]" />
            {kicker}
          </p>
          <h2 className="font-display text-2xl leading-tight font-bold tracking-[-.03em] text-[#111827] sm:text-[28px]">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-4 text-xs font-extrabold text-[#064E3B] transition hover:bg-[#D1FAE5]"
        >
          Leave a Review
        </button>
      </div>

      {/* Rating Summary Card */}
      <div className="mb-4 grid gap-4 rounded-[22px] border border-[#E5E7EB] bg-white p-5 sm:grid-cols-[110px_minmax(0,1fr)] sm:items-center">
        <div className="text-center">
          <p className="font-display text-4xl font-bold leading-none text-[#064E3B]">
            {reviewCount > 0 || defaultRating > 0 ? averageRating.toFixed(1) : 'New'}
          </p>
          <div className="mt-2 flex justify-center">
            <Stars rating={averageRating} size={15} />
          </div>
          <p className="mt-1 text-xs font-semibold text-[#6B7280]">
            {reviewCount} review{reviewCount !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="grid gap-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingCounts[star] || 0
            const pct = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0
            return (
              <div key={star} className="flex items-center gap-2.5 text-xs font-bold text-[#374151]">
                <span className="w-6 shrink-0 text-right">{star}★</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E5E7EB]">
                  <div
                    className="h-full rounded-full bg-[#059669] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-5 shrink-0 text-right text-[#6B7280]">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review Cards */}
      {reviews.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-[20px] border border-[#E5E7EB] bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#D1FAE5] font-display text-xs font-extrabold text-[#064E3B]">
                    {initials(review.author)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[#111827]">{review.author}</p>
                    <p className="text-xs font-semibold text-[#6B7280]">{formatDate(review.date)}</p>
                  </div>
                </div>
                {review.verified !== false && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D1FAE5]/75 px-2.5 py-0.5 text-[11px] font-extrabold text-[#064E3B]">
                    <Check size={12} className="text-[#059669]" /> Verified
                  </span>
                )}
              </div>
              <div className="mt-2.5">
                <Stars rating={review.rating} size={14} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#374151]">{review.comment}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[20px] border border-dashed border-[#D5E5CE] bg-[#F8FAF7] px-5 py-7 text-center">
          <p className="text-sm font-bold text-[#064E3B]">No reviews yet</p>
          <p className="mt-1 text-xs text-[#6B7280]">Be the first visitor to share your experience!</p>
        </div>
      )}

      {/* Review Composer Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#062b1f]/65 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[24px] border border-[#E5E7EB] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h3 className="font-display text-xl font-bold text-[#111827]">Leave a Review</h3>
              <button
                type="button"
                aria-label="Close review dialog"
                onClick={() => setOpen(false)}
                className="grid size-9 place-items-center rounded-xl text-[#064E3B] hover:bg-[#D1FAE5]"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
              <div>
                <p className="mb-2 text-sm font-bold text-[#111827]">Your rating</p>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} stars`}
                      onClick={() => setRating(star)}
                      className="grid size-11 place-items-center rounded-xl bg-[#F8FAF7] hover:bg-[#D1FAE5]"
                    >
                      <Star
                        size={22}
                        className={star <= rating ? 'fill-[#e69a1d] text-[#e69a1d]' : 'text-[#cbd5e1]'}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <label className="grid gap-1 text-sm font-bold text-[#111827]">
                Your name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm"
                  placeholder="Enter your name"
                />
              </label>
              <label className="grid gap-1 text-sm font-bold text-[#111827]">
                Share your experience
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  minLength={8}
                  rows={4}
                  placeholder="What stood out on your visit?"
                  className="rounded-xl border border-[#E5E7EB] p-3 text-sm"
                />
              </label>
              <p className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                <ShieldCheck size={14} className="text-[#059669]" />
                Reviews are shown immediately for visitors.
              </p>
              <button
                type="submit"
                className="min-h-12 w-full rounded-xl bg-[#059669] text-sm font-extrabold text-white transition hover:bg-[#064E3B]"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

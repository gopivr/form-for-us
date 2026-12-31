import { ArrowLeft, ArrowRight, BadgeCheck, Check, Heart, MapPin, Minus, Plus, ShieldCheck, ShoppingBag, Sprout, Star, Truck } from "lucide-react";
import { money } from './farmModel';
import ImageGallery from './ImageGallery';
function Stars({ rating, size = 16 }) {
  const rounded = Math.round(rating);
  return <span className="inline-flex items-center gap-0.5" aria-hidden="true">{[1, 2, 3, 4, 5].map((index) => <Star
    key={index}
    size={size}
    className={index <= rounded ? "fill-[#e69a1d] text-[#e69a1d]" : "fill-line text-line"}
  />)}</span>;
}
const formatDate = (value) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
export default function ProductDetail({
  product,
  backLabel,
  quantity,
  saved,
  relatedProducts,
  exploreProducts,
  onBack,
  onToggleSave,
  onQuantityChange,
  onBuyNow,
  onExploreAll,
  renderProductCard
}) {
  const baseGallery = product.gallery?.filter(Boolean) ?? [];
  const fallbackPool = [product.image, "/farmforus/harvest.webp", "/farmforus/farm-visit.webp", "/farmforus/courier.webp"].filter(Boolean);
  const gallery = baseGallery.length >= 4 ? baseGallery.slice(0, 4) : [...baseGallery, ...fallbackPool].slice(0, 4);
  const reviews = product.reviews ?? [];
  const averageRating = product.rating ?? (reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0);
  const reviewCount = product.reviewCount ?? reviews.length;
  const outOfStock = product.stock < 1;
  const atLimit = quantity >= product.stock || quantity >= 99;
  return <div className="animate-farm-fade">{
    /* Top back bar */
  }<div className="mb-4 flex items-center justify-between gap-2 sm:mb-6"><button
    type="button"
    onClick={onBack}
    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-sm font-extrabold text-forest hover:bg-mint"
  ><ArrowLeft size={17} /> Back to {backLabel}</button><button
    type="button"
    onClick={onToggleSave}
    aria-pressed={saved}
    aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-sm font-bold text-forest hover:bg-mint"
  ><Heart size={18} className={saved ? "fill-[#087c53] text-brand" : ""} /><span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span></button></div>{
    /* Main image + 4 thumbnails + product info */
  }<div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-10">{
    /* Image gallery */
  }<ImageGallery
    images={gallery}
    alt={product.name}
    badge={product.badge}
    ariaLabel="Product photos"
  />{
    /* Product details */
  }<section className="flex min-w-0 flex-col gap-4"><div><span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-extrabold tracking-[.12em] text-forest uppercase"><Sprout size={13} className="text-brand" /> {product.category}</span>{
    /* Heading */
  }<h1 className="mt-3 font-display text-[clamp(1.9rem,4vw,2.75rem)] leading-[1.05] font-bold tracking-[-.04em] text-ink">{product.name}</h1>{
    /* Short heading */
  }<p className="mt-1.5 text-base font-semibold text-brand">{product.shortHeading ?? `Fresh from ${product.farm} \xB7 ${product.area}`}</p><p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-muted"><span className="inline-flex items-center gap-1"><MapPin size={14} className="text-brand" /> {product.farm}</span><span>· {product.area}</span></p></div>{
    /* Review stars */
  }<a
    href="#product-reviews"
    className="inline-flex w-fit items-center gap-2 rounded-xl border border-line bg-field px-3 py-2 text-sm hover:border-brand/40"
  >{reviewCount > 0 ? <><Stars rating={averageRating} size={17} /><strong className="font-extrabold text-ink">{averageRating.toFixed(1)}</strong><span className="text-muted">({reviewCount} review{reviewCount !== 1 ? "s" : ""})</span></> : <><Stars rating={0} size={17} /><span className="font-semibold text-muted">No reviews yet</span></>}</a>{
    /* Price */
  }<div className="flex flex-wrap items-baseline gap-2 border-y border-line py-3.5"><span className="font-display text-3xl font-bold text-forest sm:text-4xl">{money(product.price)}</span><span className="text-sm font-semibold text-muted">/ {product.unit}</span><span className={`ml-auto rounded-full px-3 py-1 text-xs font-extrabold ${outOfStock ? "bg-[#fff0e8] text-[#863817]" : "bg-mint text-forest"}`}>{outOfStock ? "Out of stock" : `${product.stock} available`}</span></div>{
    /* Body description */
  }<div className="space-y-2"><h2 className="text-sm font-extrabold tracking-[.1em] text-forest uppercase">About this product</h2><p className="text-sm leading-relaxed text-muted sm:text-base">{product.description}</p></div>{
    /* Quick meta chips */
  }<div className="flex flex-wrap gap-2 text-xs font-bold text-forest">{product.harvest && <span className="inline-flex items-center gap-1.5 rounded-lg bg-field px-3 py-1.5"><Check size={14} className="text-brand" /> Harvested {formatDate(product.harvest)}</span>}{product.certification && <span className="inline-flex items-center gap-1.5 rounded-lg bg-field px-3 py-1.5"><BadgeCheck size={14} className="text-brand" /> {product.certification}</span>}<span className="inline-flex items-center gap-1.5 rounded-lg bg-field px-3 py-1.5"><Truck size={14} className="text-brand" /> {product.cash ? "Cash on delivery" : "Delivery info in cart"}</span></div>{
    /* Two buttons side by side: Buy Now & Add to Cart (or - qty +) */
  }<div className="mt-1 grid grid-cols-2 gap-3"><button
    type="button"
    disabled={outOfStock}
    onClick={onBuyNow}
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-extrabold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-field disabled:text-muted"
  >
              Buy now
            </button>{quantity > 0 ? <div
    className="flex min-h-12 w-full items-center justify-between rounded-xl border border-brand/30 bg-mint px-1.5 text-forest"
    role="group"
    aria-label={`${product.name} quantity`}
  ><button
    type="button"
    onClick={() => onQuantityChange(-1)}
    aria-label={`Remove one ${product.name}`}
    className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-forest shadow-sm transition hover:bg-brand hover:text-white"
  ><Minus size={17} /></button><span className="px-2 text-base font-extrabold" aria-live="polite">{quantity}</span><button
    type="button"
    onClick={() => onQuantityChange(1)}
    disabled={atLimit}
    aria-label={`Add one ${product.name}`}
    className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-forest shadow-sm transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
  ><Plus size={17} /></button></div> : <button
    type="button"
    disabled={outOfStock}
    onClick={() => onQuantityChange(1)}
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white transition hover:bg-forest disabled:cursor-not-allowed disabled:bg-field disabled:text-muted"
  ><ShoppingBag size={17} />{outOfStock ? "Out of stock" : "Add to cart"}</button>}</div><p className="flex items-center gap-2 text-xs font-semibold text-muted"><ShieldCheck size={15} className="shrink-0 text-brand" />
            Freshness guarantee directly from verified local growers.
          </p></section></div>{
    /* Related products */
  }{relatedProducts.length > 0 && <section className="mt-10 border-t border-line pt-8 sm:mt-14 sm:pt-10"><div className="mb-4 flex items-end justify-between gap-3 sm:mb-5"><div><p className="mb-1 flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-brand uppercase"><span className="size-1.5 rounded-full bg-[#0d9262]" /> Similar picks
              </p><h2 className="font-display text-2xl leading-tight font-bold tracking-[-.035em] text-ink sm:text-[32px]">
                Related products
              </h2></div></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{relatedProducts.map((item) => renderProductCard(item))}</div></section>}{
    /* People's reviews */
  }<section id="product-reviews" className="mt-10 scroll-mt-28 border-t border-line pt-8 sm:mt-14 sm:pt-10"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1 flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-brand uppercase"><span className="size-1.5 rounded-full bg-[#0d9262]" /> Community feedback
            </p><h2 className="font-display text-2xl leading-tight font-bold tracking-[-.035em] text-ink sm:text-[32px]">
              People’s reviews
            </h2></div>{reviewCount > 0 && <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-field px-4 py-2.5"><strong className="font-display text-2xl font-bold text-forest">{averageRating.toFixed(1)}</strong><div className="grid gap-0.5"><Stars rating={averageRating} size={15} /><span className="text-xs font-semibold text-muted">{reviewCount} review{reviewCount !== 1 ? "s" : ""}</span></div></div>}</div>{reviews.length > 0 ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{reviews.map((review) => <article key={review.id} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><Stars rating={review.rating} size={15} /><span className="text-xs font-semibold text-muted">{formatDate(review.date)}</span></div><p className="text-sm leading-relaxed text-ink">{review.comment}</p><div className="mt-auto flex items-center gap-2 pt-1 text-xs font-bold text-forest"><span>{review.author}</span>{review.verified && <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-[11px] font-extrabold text-brand"><Check size={12} /> Verified buyer
                    </span>}</div></article>)}</div> : <div className="rounded-2xl border border-line bg-field p-6 text-center"><p className="text-sm font-bold text-forest">No customer reviews yet</p><p className="mt-1 text-sm text-muted">Reviews from buyers will show up here once orders are delivered.</p></div>}</section>{
    /* Explore more */
  }{exploreProducts.length > 0 && <section className="mt-10 border-t border-line pt-8 sm:mt-14 sm:pt-10"><div className="mb-4 flex items-end justify-between gap-3 sm:mb-5"><div><p className="mb-1 flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-brand uppercase"><span className="size-1.5 rounded-full bg-[#0d9262]" /> Keep browsing
              </p><h2 className="font-display text-2xl leading-tight font-bold tracking-[-.035em] text-ink sm:text-[32px]">
                Explore more
              </h2></div><button
    type="button"
    onClick={onExploreAll}
    className="flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-extrabold text-brand hover:underline"
  >
              View all <ArrowRight size={16} /></button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{exploreProducts.map((item) => renderProductCard(item))}</div></section>}</div>;
}

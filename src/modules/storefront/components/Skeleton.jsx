// Storefront skeleton loaders. These mirror the real layouts (product card, product
// grid, product detail, store list, reviews, hero) so the page doesn't jump when the
// data arrives. All blocks share the `sf-skel` shimmer style from storefront.css.

// Base shimmer block. Pass any width/height/radius you need.
export function Skeleton({ w = "100%", h = 14, r = 6, style = {}, className = "" }) {
  return (
    <span
      className={`sf-skel ${className}`}
      style={{ width: w, height: h, borderRadius: r, ...style }}
      aria-hidden="true"
    />
  );
}

// Mirrors ProductCard: media area, 2-line name, brand, price row, button.
// `.sf-card__body` is a centered flex column with a 6px gap, so we lean on that for
// spacing instead of per-item margins (keeps it visually identical to a real card).
export function ProductCardSkeleton() {
  return (
    <div className="sf-card sf-card--skel" aria-hidden="true">
      <div className="sf-skel sf-skel__media" />
      <div className="sf-card__body">
        <Skeleton h={13} w="92%" />
        <Skeleton h={13} w="62%" />
        <Skeleton h={11} w="40%" style={{ marginTop: 4 }} />
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}>
          <Skeleton h={18} w={78} />
          <Skeleton h={12} w={52} />
        </div>
        <Skeleton h={40} w="100%" r={8} style={{ marginTop: 8 }} />
      </div>
    </div>
  );
}

// A grid of card skeletons — use while a product list is loading.
export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="sf-grid" role="status" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

// Mirrors the product detail page: gallery stage + thumbs on the left, info on the right.
export function ProductDetailSkeleton() {
  return (
    <div className="sf-pdp2" role="status" aria-label="Loading product">
      <nav className="sf-crumb">
        <Skeleton h={11} w={210} />
      </nav>

      <div className="sf-pdp2__top">
        <div className="sf-pdp2__gallery">
          <div className="sf-skel sf-skel__stage" />
          <div className="sf-pdp2__thumbs">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} w={64} h={64} r={8} />
            ))}
          </div>
        </div>

        <div className="sf-pdp2__info">
          <Skeleton h={11} w={90} />
          <Skeleton h={26} w="85%" style={{ marginTop: 12 }} />
          <Skeleton h={13} w={130} style={{ marginTop: 10 }} />

          <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 20 }}>
            <Skeleton h={30} w={130} />
            <Skeleton h={16} w={70} />
            <Skeleton h={16} w={60} />
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <Skeleton h={46} w={130} r={8} />
            <Skeleton h={46} w={170} r={8} />
            <Skeleton h={46} w={46} r={8} />
          </div>

          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 10 }}>
            <Skeleton h={12} w="55%" />
            <Skeleton h={12} w="45%" />
            <Skeleton h={12} w="60%" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Store locator list skeleton (that page uses inline styles, so this one does too).
export function StoreListSkeleton({ count = 4 }) {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 14 }}
      role="status"
      aria-label="Loading showrooms"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            border: "1px solid #ece4cd",
            borderRadius: 12,
            padding: 16,
            background: "#fff",
          }}
        >
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Skeleton w={34} h={34} r="50%" />
            <div style={{ flex: 1 }}>
              <Skeleton h={15} w="55%" />
              <Skeleton h={11} w="30%" style={{ marginTop: 8 }} />
            </div>
          </div>
          <Skeleton h={12} w="90%" style={{ marginTop: 14 }} />
          <Skeleton h={12} w="70%" style={{ marginTop: 8 }} />
        </div>
      ))}
    </div>
  );
}

// Reviews list skeleton.
export function ReviewsSkeleton({ count = 3 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }} role="status" aria-label="Loading reviews">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ borderBottom: "1px solid #ece4cd", paddingBottom: 16 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Skeleton w={32} h={32} r="50%" />
            <div style={{ flex: 1 }}>
              <Skeleton h={12} w="28%" />
              <Skeleton h={10} w="18%" style={{ marginTop: 6 }} />
            </div>
          </div>
          <Skeleton h={12} w="95%" style={{ marginTop: 12 }} />
          <Skeleton h={12} w="80%" style={{ marginTop: 6 }} />
        </div>
      ))}
    </div>
  );
}

// Hero banner placeholder (keeps the hero's height so the page doesn't shift).
export function HeroSkeleton() {
  return <div className="sf-skel sf-skel__hero" role="status" aria-label="Loading banner" />;
}

export default Skeleton;

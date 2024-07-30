import "@/scss/components/auth/brand-mark.scss";

export function BrandMark() {
  return (
    <div className="brand_mark">
      <span className="brand_mark_monogram" aria-hidden="true">
        K
      </span>
      <span className="brand_mark_name">Kept</span>
    </div>
  );
}

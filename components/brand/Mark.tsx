/* eslint-disable @next/next/no-img-element */
/** Renders a fixed brand mark SVG from /public/brand exactly as supplied (never recoloured). */
export function Mark({
  src,
  alt = "",
  size = 64,
  className = "",
  priority = false,
}: {
  src: string;
  alt?: string;
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  const isTall = src.includes("build-karo");
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={isTall ? Math.round((size * 19) / 16) : size}
      className={`pixelated select-none ${className}`}
      draggable={false}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}

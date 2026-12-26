const SIZES = {
  scene: { width: 1920, height: 1080 },
  banner: { width: 1920, height: 800 },
} as const;

/** Image fixe calculée par le moteur du site : affichée en premier, et seule si l'appareil ne peut pas faire mieux. */
export default function Still({
  name,
  className = "",
  eager = false,
  format = "scene",
  alt = "",
  sizes = "100vw",
}: {
  name: string;
  className?: string;
  eager?: boolean;
  format?: keyof typeof SIZES;
  alt?: string;
  sizes?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/renders/${name}.webp`}
      srcSet={`/renders/${name}-960.webp 960w, /renders/${name}.webp 1920w`}
      sizes={sizes}
      alt={alt}
      {...SIZES[format]}
      loading={eager ? "eager" : "lazy"}
      {...(eager ? { fetchpriority: "high" } : {})}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

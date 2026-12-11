// The two marks, drawn rather than typed so they look the same everywhere.

export function Exists({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true">
      <path d="M4 2.5h8v11H4M5.6 8H12" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function Psi({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true">
      <path
        d="M8 1.5v13M3.4 3c0 6.4 9.2 6.4 9.2 0M5.6 14.5h4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  )
}

export function Figure({
  src,
  alt,
  w,
  h,
  caption,
  link,
  pixel,
  frame,
}: {
  src: string
  alt: string
  w: number
  h: number
  caption?: string
  link?: string
  pixel?: boolean
  frame?: boolean
}) {
  const img = (
    <img
      src={src}
      alt={alt}
      width={w}
      height={h}
      loading="lazy"
      decoding="async"
      className={pixel ? 'pixel' : undefined}
    />
  )
  return (
    <figure className={`figure${frame ? ' framed' : ''}`}>
      {link ? (
        <a href={link} target="_blank" rel="noopener">
          {img}
        </a>
      ) : (
        img
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

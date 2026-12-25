/** Teks raksasa yang berjalan terus, lalu ditutup bilah-bilah mendatar saat digulir. */
export function Marquee({ text }: { text: string }) {
  const half = (hidden: boolean) => (
    <div aria-hidden={hidden} className="flex shrink-0">
      {[0, 1, 2].map((index) => (
        <span key={index} aria-hidden={index > 0} className="flex shrink-0 items-center">
          {text}
          <svg viewBox="0 0 20 20" aria-hidden="true" className="mx-[0.45em] w-[0.3em] opacity-60">
            <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="0.6" />
          </svg>
        </span>
      ))}
    </div>
  )

  return (
    <div
      data-akhir-panggung
      className="relative flex h-[70svh] items-center overflow-hidden md:h-[88svh]"
    >
      <div
        data-berjalan
        className="teks-berjalan flex w-max text-[clamp(5rem,17vw,19rem)] leading-none font-medium tracking-[-0.055em] whitespace-nowrap"
      >
        {half(false)}
        {half(true)}
      </div>
      <div data-bilah aria-hidden="true" className="bilah">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <span key={index} />
        ))}
      </div>
    </div>
  )
}

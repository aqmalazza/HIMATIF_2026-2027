import Image from 'next/image'

type LogoProps = { src: string | null; size: number; className?: string }

// Nama himpunan atau kabinet selalu tertulis di sampingnya, jadi logo tidak perlu dibacakan pembaca layar.
export function Logo({ src, size, className = 'shrink-0' }: LogoProps) {
  if (!src) return <span className="size-10 shrink-0 rounded-full bg-latar-lembut" />
  return <Image src={src} alt="" width={size} height={size} className={className} />
}

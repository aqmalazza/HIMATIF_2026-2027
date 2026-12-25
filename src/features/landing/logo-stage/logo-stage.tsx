import Image from 'next/image'

type LogoStageProps = { logo: string | null; cabinetLogo: string | null }

/**
 * Tempat kedua logo di hero. Gambar inilah yang tampil pertama kali, tanpa JavaScript, dan saat
 * gerakan dimatikan. Setelah mesin animasi siap, kepingan di kanvas menggantikannya persis di
 * tempat yang sama. Nama keduanya tertulis di atasnya, jadi tidak perlu dibacakan pembaca layar.
 */
export function LogoStage({ logo, cabinetLogo }: LogoStageProps) {
  return (
    <div aria-hidden="true" className="panggung">
      {[logo, cabinetLogo].map(
        (src, index) =>
          src && (
            <Image
              key={src}
              src={src}
              alt=""
              width={index ? 1080 : 1140}
              height={index ? 922 : 1140}
              loading="eager"
              data-logo={index}
            />
          ),
      )}
    </div>
  )
}

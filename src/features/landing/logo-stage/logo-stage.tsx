import Image from 'next/image'

type LogoStageProps = { logo: string | null; cabinetLogo: string | null }

/**
 * Tempat kedua logo di hero. Gambar ini tampil penuh tanpa JavaScript dan saat gerakan dimatikan.
 * Selama animasi disiapkan, gambarnya terisi sedikit demi sedikit sebagai tanda memuat, lalu
 * kepingan di kanvas menggantikannya. Nama keduanya tertulis di atasnya, jadi tidak perlu
 * dibacakan pembaca layar.
 */
export function LogoStage({ logo, cabinetLogo }: LogoStageProps) {
  return (
    <div data-tempat-logo aria-hidden="true" className="panggung">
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
              fetchPriority="high"
              data-logo={index}
            />
          ),
      )}
      <p className="pemuat">
        <span className="pemuat-garis" />
      </p>
    </div>
  )
}

/** Kanvas animasi kedua logo, tetap di layar dari hero sampai teks berjalan. */
export function LogoCanvas() {
  return <canvas data-kanvas-logo aria-hidden="true" className="panggung-kanvas" />
}

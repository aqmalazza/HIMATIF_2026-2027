type RisingTitleProps = { id: string; text: string; className?: string }

/**
 * Judul section yang naik kata demi kata dari balik garis dasarnya. Pembaca layar membacanya sebagai
 * satu kalimat. Geraknya di rising-title-animation.ts.
 */
export function RisingTitle({ id, text, className = '' }: RisingTitleProps) {
  return (
    <h2 id={id} aria-label={text} data-judul-naik className={`judul-naik ${className}`}>
      {text.split(' ').map((word, index) => (
        <span key={index} aria-hidden="true">
          <span>{word}</span>
        </span>
      ))}
    </h2>
  )
}

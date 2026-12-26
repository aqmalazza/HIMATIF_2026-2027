const DIGITS = '0123456789'

/** Angka yang bergulir dari nol. Pembaca layar mendapat angkanya langsung. */
export function RollingNumber({ value }: { value: number }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="angka-gulir">
        {[...String(value)].map((digit, index) => (
          <span key={index} data-angka={digit} style={{ translate: `0 -${digit}em` }}>
            {[...DIGITS].map((each) => (
              <span key={each}>{each}</span>
            ))}
          </span>
        ))}
      </span>
    </>
  )
}

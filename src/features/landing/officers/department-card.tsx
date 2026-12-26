import type { Department } from '@/server/content'

const DIGITS = '0123456789'

/** Angka yang bergulir dari nol. Pembaca layar mendapat angkanya langsung. */
function RollingNumber({ value }: { value: number }) {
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

/** Kartu satu departement: kepala, staf tiap divisi, dan jumlah orangnya. */
export function DepartmentCard({ department }: { department: Department }) {
  const { name, shortName, head, divisions } = department
  const count = divisions.reduce((sum, { members }) => sum + members.length, 1)

  return (
    <div className="kartu-pengurus kartu-departement">
      <p className="kartu-label">{shortName}</p>
      <h4 className="kartu-nama">{name}</h4>
      <dl>
        <div>
          <dt>Kepala Departement</dt>
          <dd className="font-semibold">{head}</dd>
        </div>
        {divisions.map((division) => (
          <div key={division.name}>
            <dt>Divisi {division.name}</dt>
            {division.members.map((member) => (
              <dd key={member}>{member}</dd>
            ))}
          </div>
        ))}
      </dl>
      <p className="kartu-jumlah">
        <span className="order-2">
          <RollingNumber value={count} />
        </span>
        <span>
          orang di
          <br /> departement ini
        </span>
      </p>
    </div>
  )
}

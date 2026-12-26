import type { Department } from '@/server/content'
import { Branch, Leaf } from './branch'
import { LeaderFace } from './officer-card'
import { Portrait } from './portrait'
import { RollingNumber } from './rolling-number'

/** Satu departement: kepala di puncak, lalu tiap divisi, lalu semua stafnya. */
export function DepartmentTree({ department }: { department: Department }) {
  const { name, shortName, head, divisions } = department
  const count = divisions.reduce((sum, { members }) => sum + members.length, 1)

  return (
    <article className="departement">
      <div className="departement-kepala">
        <div data-samping className="departement-judul">
          <p className="departement-singkat">{shortName}</p>
          <h3>Departement {name}</h3>
        </div>
        <div data-kartu className="tempat-kartu">
          <div className="kartu-pengurus">
            <LeaderFace person={head} position="Kepala Departement" />
          </div>
        </div>
        <p data-samping className="departement-jumlah">
          <RollingNumber value={count} />
          <span>orang di departement ini</span>
        </p>
      </div>

      <Branch count={divisions.length} className="cabang-divisi">
        {divisions.map((division) => (
          <Leaf key={division.name}>
            <h4 className="simpul-divisi">{division.name}</h4>
            <Branch count={division.members.length} className="cabang-staf">
              {division.members.map((member) => (
                <Leaf key={member.name}>
                  <figure data-staf className="staf">
                    <Portrait {...member} sizes="(min-width: 48rem) 10rem, 40vw" />
                    <figcaption>{member.name}</figcaption>
                  </figure>
                </Leaf>
              ))}
            </Branch>
          </Leaf>
        ))}
      </Branch>
    </article>
  )
}

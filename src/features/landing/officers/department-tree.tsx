import type { Department } from '@/server/content'
import { Branch, Leaf } from './branch'
import { LeaderFace } from './officer-card'
import { Portrait } from './portrait'
import { TreeHead } from './tree-head'

/** Satu departement: kepala di puncak, lalu tiap divisi, lalu semua stafnya. */
export function DepartmentTree({ department }: { department: Department }) {
  const { name, shortName, head, divisions } = department

  return (
    <article className="departement">
      <TreeHead short={shortName} title={`Departement ${name}`}>
        <div className="kartu-pengurus">
          <LeaderFace person={head} position="Kepala Departement" />
        </div>
      </TreeHead>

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

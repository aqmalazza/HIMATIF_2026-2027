import type { Department, Officer, Profile, Site } from '@/server/content'
import { Branch, Leaf } from './branch'
import { DepartmentTree } from './department-tree'
import { OfficerCard } from './officer-card'

type OfficersProps = {
  site: Site
  profile: Profile
  officers: Officer[]
  departments: Department[]
}

/**
 * Seluruh pengurus kabinet sebagai pohon: pengurus harian terpusat ke ketua umum, dan staf tiap
 * departement terpusat ke kepalanya. Geraknya di officers-animation.ts, garisnya di tree.css.
 */
export function Officers({ site, profile, officers, departments }: OfficersProps) {
  const title = `Pengurus ${profile.cabinetName ?? site.shortName}`
  const details = [
    site.headerName,
    site.campus,
    profile.periodLabel && `Periode ${profile.periodLabel}`,
  ]
  const [chair, ...core] = officers

  return (
    <section id="pengurus" aria-labelledby="judul-pengurus" className="bidang pengurus">
      <div className="pengurus-isi">
        <h2 id="judul-pengurus" aria-label={title} className="pengurus-judul">
          {title.split(' ').map((word, index) => (
            <span key={index} aria-hidden="true" className="inline-block whitespace-pre">
              {[...`${index ? ' ' : ''}${word}`].map((letter, at) => (
                <span key={at} data-huruf-judul className="inline-block whitespace-pre">
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </h2>
        <div data-keterangan className="pengurus-keterangan">
          {details.map((line) => line && <p key={line}>{line}</p>)}
        </div>

        {chair && (
          <article className="harian">
            <h3 className="simpul-divisi">Badan Pengurus Harian</h3>
            <div data-kartu className="tempat-kartu">
              <OfficerCard officer={chair} />
            </div>
            {core.length > 0 && (
              <Branch count={core.length} className="cabang-harian">
                {core.map((officer) => (
                  <Leaf key={`${officer.order} ${officer.name}`}>
                    <div data-kartu className="tempat-kartu">
                      <OfficerCard officer={officer} />
                    </div>
                  </Leaf>
                ))}
              </Branch>
            )}
          </article>
        )}

        {departments.map((department) => (
          <DepartmentTree key={department.shortName} department={department} />
        ))}
      </div>
    </section>
  )
}

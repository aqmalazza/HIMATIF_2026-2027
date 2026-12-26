import type { Department, Officer, Profile, Site } from '@/server/content'
import { DepartmentCard } from './department-card'
import { OfficerCard } from './officer-card'

type OfficersProps = {
  site: Site
  profile: Profile
  officers: Officer[]
  departments: Department[]
}

/**
 * Seluruh pengurus kabinet: pengurus harian, lalu tiap departement. Judul dan kartunya digerakkan
 * officers-animation.ts, tampilannya di officers.css.
 */
export function Officers({ site, profile, officers, departments }: OfficersProps) {
  const title = `Pengurus ${profile.cabinetName ?? site.shortName}`
  const details = [
    site.headerName,
    site.campus,
    profile.periodLabel && `Periode ${profile.periodLabel}`,
  ]

  return (
    <section
      id="pengurus"
      data-header-ringkas
      aria-labelledby="judul-pengurus"
      className="bidang pengurus"
    >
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

        {officers.length > 0 && (
          <>
            <h3 className="pengurus-kelompok">Badan Pengurus Harian</h3>
            <ul className="pengurus-baris pengurus-harian">
              {officers.map((officer) => (
                <li key={`${officer.order} ${officer.name}`} data-kartu>
                  <OfficerCard officer={officer} />
                </li>
              ))}
            </ul>
          </>
        )}

        {departments.length > 0 && (
          <>
            <h3 className="pengurus-kelompok">Departement</h3>
            <ul className="pengurus-baris pengurus-departement">
              {departments.map((department) => (
                <li key={department.shortName} data-kartu>
                  <DepartmentCard department={department} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}

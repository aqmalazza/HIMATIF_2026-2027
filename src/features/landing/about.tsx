import { ImageBox } from '@/components/ui/image-box'
import { Section } from '@/components/ui/section'
import type { Profile } from '@/server/content'

export function About({ profile }: { profile: Profile }) {
  const cabinet = [profile.cabinetName, profile.periodLabel].filter(Boolean).join(' · ')
  // Angka kosong atau 0 tidak ditampilkan.
  const numbers = [
    { label: 'Pengurus', value: profile.officerCount },
    { label: 'Program kerja', value: profile.programCount },
    { label: 'Tahun berdiri', value: profile.foundedYear },
  ].filter((item) => item.value)

  return (
    <Section id="tentang" title="Tentang">
      <div className={profile.photo ? 'grid gap-8 lg:grid-cols-2' : ''}>
        <div className="space-y-6">
          <p className="text-lg">{profile.summary}</p>
          {cabinet && <p className="font-medium">{cabinet}</p>}
          {numbers.length > 0 && (
            <dl className="flex flex-wrap gap-8">
              {numbers.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-teks-lembut">{label}</dt>
                  <dd className="text-3xl font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {profile.photo && (
          <ImageBox
            src={profile.photo}
            alt={profile.photoAlt}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-video"
          />
        )}
      </div>
    </Section>
  )
}

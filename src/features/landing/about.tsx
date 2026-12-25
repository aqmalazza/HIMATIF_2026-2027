import { Reveal } from '@/components/motion/reveal'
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
      <Reveal className={profile.photo ? 'grid items-center gap-10 lg:grid-cols-2 lg:gap-16' : ''}>
        <div className="space-y-8">
          <p className="max-w-[65ch] text-lg leading-relaxed">{profile.summary}</p>
          {cabinet && (
            <p className="border-l-4 border-cyan pl-4 text-xl font-bold text-navy">{cabinet}</p>
          )}
          {numbers.length > 0 && (
            <dl className="flex flex-wrap gap-x-12 gap-y-6">
              {numbers.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-teks-lembut">{label}</dt>
                  <dd className="text-5xl font-extrabold text-royal">{value}</dd>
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
            className="aspect-video rounded-kartu"
          />
        )}
      </Reveal>
    </Section>
  )
}

import type { Profile } from '@/server/content'

type AboutProps = { profile: Profile; sentence: string }

export function About({ profile, sentence }: AboutProps) {
  // Kalimat pertama menjadi pernyataan besar, sisanya menjadi keterangan di bawah garis.
  const [, statement, rest] = profile.summary.match(/^(.+?[.!?])(?:\s+(.+))?$/s) ?? [
    '',
    profile.summary,
  ]
  // Angka kosong atau 0 tidak ditampilkan.
  const numbers = [
    { label: 'Pengurus', value: profile.officerCount },
    { label: 'Program kerja', value: profile.programCount },
    { label: 'Tahun berdiri', value: profile.foundedYear },
  ].filter((item) => item.value)

  return (
    <section
      id="tentang"
      aria-labelledby="judul-tentang"
      className="relative flex min-h-svh flex-col justify-center py-24 md:py-32"
    >
      <div className="wadah grid gap-x-8 lg:grid-cols-12">
        <h2 id="judul-tentang" className="mb-6 text-sm tracking-normal lg:col-span-2 lg:pt-4">
          Tentang
          <span aria-hidden="true" className="mt-1 block font-kode text-xs text-teks-lembut">
            $ cat tentang.md
          </span>
        </h2>
        <div className="lg:col-span-10">
          <p className="indent-[2.5em] text-[clamp(1.6rem,4.3*var(--lebar),5rem)] leading-[1.14] font-medium tracking-[-0.03em]">
            <span data-menyala className="teks-menyala">
              {statement}
            </span>
          </p>
          <div data-garis className="garis-tambah mt-12 md:mt-20" />
          <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
            <div className="space-y-8">
              <p className="max-w-[22rem] font-medium">{sentence}</p>
              {numbers.length > 0 && (
                <dl className="flex flex-wrap gap-x-10 gap-y-4">
                  {numbers.map(({ label, value }) => (
                    <div key={label} className="flex flex-col-reverse">
                      <dt className="text-sm text-teks-lembut">{label}</dt>
                      <dd className="text-3xl tracking-tight">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {rest && <p className="max-w-[34rem] text-lg text-pretty">{rest}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

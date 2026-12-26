import Link from 'next/link'
import { Logo } from '@/components/ui/logo'
import { getProfile, getSite } from '@/server/content'
import css from './brand.module.css'
import { classes } from './classes'

type BrandProps = { href: string; subtitle?: string; compact?: boolean }

/** Kedua logo dan nama kabinet, sama seperti di header landing page. */
export async function Brand({ href, subtitle, compact }: BrandProps) {
  const [site, profile] = await Promise.all([getSite(), getProfile()])
  return (
    <Link href={href} className={classes(css.merek, compact && css.ringkas)}>
      <Logo src={site.logo} size={44} className={css.himpunan} />
      {profile.cabinetLogo && <Logo src={profile.cabinetLogo} size={44} className={css.kabinet} />}
      <span className={css.nama}>
        <b>{profile.cabinetName ?? site.shortName}</b> <small>{subtitle ?? site.headerName}</small>
      </span>
    </Link>
  )
}

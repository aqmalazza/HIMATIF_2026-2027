import type { SectionLink } from '../section-link'

type NavLinksProps = { links: SectionLink[]; active: string | null; onSelect?: () => void }

export function NavLinks({ links, active, onSelect }: NavLinksProps) {
  return links.map(({ id, label }) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={active === id ? 'true' : undefined}
        onClick={onSelect}
        className="tautan-menu"
      >
        {label}
      </a>
    </li>
  ))
}

import type { SectionLink } from '../section-link'

type NavLinksProps = { links: SectionLink[]; active: string | null; onSelect?: () => void }

export function NavLinks({ links, active, onSelect }: NavLinksProps) {
  return links.map(({ id, label, isButton }) => (
    <li key={id} className={isButton ? 'xl:ml-auto' : undefined}>
      <a
        href={`#${id}`}
        aria-current={active === id ? 'true' : undefined}
        onClick={onSelect}
        className={`inline-block px-3 py-2 underline-offset-8 transition-colors aria-[current]:underline ${
          isButton
            ? 'rounded-kartu border border-teks/40 px-5 hover:border-teks in-[dialog]:border-0 in-[dialog]:px-3'
            : 'text-teks-lembut hover:text-teks aria-[current]:text-teks in-[dialog]:text-teks'
        }`}
      >
        {label}
      </a>
    </li>
  ))
}

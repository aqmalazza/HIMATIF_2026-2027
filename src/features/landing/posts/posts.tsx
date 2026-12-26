import type { CSSProperties } from 'react'
import { RisingTitle } from '@/components/motion/rising-title'
import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
import type { Post } from '@/server/content'
import { formatDate, numberWord } from '../format'

/** Banyaknya berita di panggung. Sisanya masuk daftar di bawahnya. */
const ON_STAGE = 6
/** Banyaknya baris daftar yang langsung terlihat. */
const IN_LIST = 4
/** Banyaknya bilah yang menutup panggung dari bawah. */
const BLINDS = 5

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function Title({ post }: { post: Post }) {
  return (
    <h3>{post.url ? <ExternalLink href={post.url}>{post.title}</ExternalLink> : post.title}</h3>
  )
}

function Row({ post }: { post: Post }) {
  return (
    <li className="berita-baris sapuan">
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      <Title post={post} />
      <p>{post.category}</p>
    </li>
  )
}

/**
 * Berita terbaru. Gambar enam yang terbaru berputar sebagai pita melengkung di depan judulnya. Saat
 * digulir, pitanya terurai, lalu kartunya datang satu per satu menjadi kisi. Berita yang lebih lama pindah sendiri ke daftar di bawahnya,
 * jadi sebanyak apa pun beritanya halamannya tetap rapi. Geraknya di posts-animation.ts.
 */
export function Posts({ posts }: { posts: Post[] }) {
  const stage = posts.slice(0, ON_STAGE)
  const list = posts.slice(ON_STAGE, ON_STAGE + IN_LIST)
  const older = posts.slice(ON_STAGE + IN_LIST)
  const keyOf = (post: Post) => `${post.publishedAt} ${post.title}`

  return (
    <section id="berita" aria-labelledby="judul-berita" className="bidang berita">
      <div data-berita className="berita-lintasan">
        <div className="berita-panggung">
          <RisingTitle id="judul-berita" text="Berita terbaru" />
          <p data-takarir className="berita-takarir">
            Kabar dan cerita dari kegiatan himpunan
          </p>
          <div data-pita aria-hidden="true" className="berita-pita" />
          <ul data-kisi data-banyak={stage.length} className="berita-kisi">
            {stage.map((post, index) => (
              <li key={keyOf(post)} className="berita-kartu">
                <ImageBox
                  src={post.image}
                  alt={post.imageAlt}
                  title={post.title}
                  order={index + 3}
                  sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                  className="berita-gambar"
                />
                <div className="berita-teks">
                  <p>
                    {post.category} ·{' '}
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  </p>
                  <Title post={post} />
                </div>
              </li>
            ))}
          </ul>
          <div className="berita-tepi">
            <p>
              {capital(numberWord(stage.length))} berita terbaru
              {list.length > 0 && ', yang lebih lama ada di daftar di bawah'}.
            </p>
            {list.length > 0 && (
              <a href="#berita-sebelumnya">
                Berita sebelumnya <span aria-hidden="true">↓</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="bidang berita-lanjutan">
        <div aria-hidden="true" className="berita-bilah">
          {Array.from({ length: BLINDS }, (_, index) => (
            <i key={index} style={{ '--ke': index } as CSSProperties} />
          ))}
        </div>
        {list.length > 0 && (
          <div id="berita-sebelumnya" className="berita-arsip wadah">
            <p>Berita sebelumnya</p>
            <ul>
              {list.map((post) => (
                <Row key={keyOf(post)} post={post} />
              ))}
            </ul>
            {older.length > 0 && (
              <details>
                <summary>Tampilkan {older.length} berita lagi</summary>
                <ul>
                  {older.map((post) => (
                    <Row key={keyOf(post)} post={post} />
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

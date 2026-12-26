import { Reveal } from '@/components/motion/reveal'
import { Card } from '@/components/ui/card'
import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
import { Section } from '@/components/ui/section'
import type { Post } from '@/server/content'
import { formatDate } from './format'

export function Posts({ posts }: { posts: Post[] }) {
  return (
    <Section id="berita" title="Berita terbaru">
      <Reveal move="naik" target="ul > li">
        <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {posts.map((post, index) => (
            // Berita terbaru paling menonjol: selebar halaman, dengan gambar di samping teks.
            <Card
              key={`${post.publishedAt} ${post.title}`}
              className="group md:first:col-span-2 md:first:flex-row md:first:gap-12"
            >
              <ImageBox
                src={post.image}
                alt={post.imageAlt}
                title={post.title}
                order={index + 3}
                sizes={
                  index === 0 ? '(min-width: 768px) 60vw, 100vw' : '(min-width: 768px) 50vw, 100vw'
                }
                className="aspect-video md:group-first:w-3/5"
              />
              <div className="flex-1 space-y-3 pt-6 md:group-first:self-center md:group-first:pt-0">
                <p className="text-sm text-teks-lembut">
                  {post.category} ·{' '}
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </p>
                <h3 className="text-xl group-first:text-2xl md:group-first:text-4xl">
                  {post.url ? (
                    <ExternalLink href={post.url}>{post.title}</ExternalLink>
                  ) : (
                    post.title
                  )}
                </h3>
              </div>
            </Card>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}

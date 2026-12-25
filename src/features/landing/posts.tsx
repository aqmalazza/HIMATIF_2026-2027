import { Card } from '@/components/ui/card'
import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
import { Section } from '@/components/ui/section'
import type { Post } from '@/server/content'
import { formatDate } from './format'

export function Posts({ posts }: { posts: Post[] }) {
  return (
    <Section id="berita" title="Berita terbaru">
      <ul className="grid gap-6 md:grid-cols-2">
        {posts.map((post, index) => (
          // Berita terbaru paling menonjol dan memakai lebar penuh.
          <Card key={`${post.publishedAt} ${post.title}`} className="group md:first:col-span-2">
            <ImageBox
              src={post.image}
              alt={post.imageAlt}
              sizes={index === 0 ? '100vw' : '(min-width: 768px) 50vw, 100vw'}
              className="aspect-video"
            />
            <div className="space-y-2 p-4">
              <p className="text-sm text-teks-lembut">
                {post.category} ·{' '}
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              </p>
              <h3 className="text-lg font-bold group-first:text-2xl">
                {post.url ? <ExternalLink href={post.url}>{post.title}</ExternalLink> : post.title}
              </h3>
            </div>
          </Card>
        ))}
      </ul>
    </Section>
  )
}

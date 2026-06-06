import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import MarkdownContent from '@/components/MarkdownContent'
import DeleteButton from '@/components/DeleteButton'
import { ArrowLeft, ExternalLink, Pin } from 'lucide-react'

type Params = Promise<{ id: string }>

const CATEGORY_LABELS: Record<string, string> = {
  CS_FUNDAMENTALS: 'CS Fundamentals',
  TECHNOLOGY: 'Technology',
  DAILY_JOURNAL: 'Daily Journal',
  GENERAL: 'General',
}

const TYPE_COLORS: Record<string, string> = {
  NOTE: '#3b82f6',
  LINK: '#8b5cf6',
  JOURNAL: '#f59e0b',
  TOPIC: '#10b981',
}

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params
  const note = await prisma.note.findUnique({ where: { id } })
  return { title: note ? `${note.title} — PKM Vault` : 'Not Found' }
}

export default async function NotePage({ params }: { params: Params }) {
  const { id } = await params
  const note = await prisma.note.findUnique({
    where: { id },
    include: { tags: { include: { tag: true } } },
  })

  if (!note) notFound()

  const dateStr = new Date(note.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm transition-opacity hover:opacity-70"
          style={{ color: 'var(--muted)' }}
        >
          <ArrowLeft size={15} />
          Back
        </Link>
        <DeleteButton id={note.id} />
      </div>

      <article className="flex flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-medium px-2.5 py-0.5 rounded-full"
              style={{
                background: `${TYPE_COLORS[note.type]}22`,
                color: TYPE_COLORS[note.type],
              }}
            >
              {note.type}
            </span>
            <span
              className="text-xs px-2.5 py-0.5 rounded-full"
              style={{ background: 'var(--border)', color: 'var(--muted)' }}
            >
              {CATEGORY_LABELS[note.category]}
            </span>
            {note.pinned && (
              <Pin size={13} style={{ color: 'var(--accent)' }} />
            )}
          </div>

          <h1 className="text-2xl font-bold leading-tight" style={{ color: 'var(--text)' }}>
            {note.title}
          </h1>

          {note.url && (
            <a
              href={note.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm break-all transition-opacity hover:opacity-70"
              style={{ color: 'var(--accent)' }}
            >
              <ExternalLink size={13} />
              {note.url}
            </a>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <time className="text-xs" style={{ color: 'var(--muted)' }}>
              {dateStr}
            </time>
            <div className="flex flex-wrap gap-1.5">
              {note.tags.map(({ tag }) => (
                <span
                  key={tag.id}
                  className="text-xs px-2 py-0.5 rounded"
                  style={{ background: 'var(--border)', color: 'var(--muted)' }}
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          </div>
        </header>

        {note.content && (
          <div
            className="rounded-xl p-6"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <MarkdownContent content={note.content} />
          </div>
        )}

        {!note.content && note.type === 'LINK' && (
          <div
            className="flex flex-col items-center gap-4 py-12 rounded-xl text-center"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <p className="text-4xl">🔗</p>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              This is an external link. Click below to open it.
            </p>
            <a
              href={note.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{ background: 'var(--accent)', color: '#000' }}
            >
              <ExternalLink size={14} />
              Open Link
            </a>
          </div>
        )}
      </article>
    </div>
  )
}

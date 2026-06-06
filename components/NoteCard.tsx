'use client'

import { useRouter } from 'next/navigation'
import { ExternalLink, Pin } from 'lucide-react'

type Tag = { tag: { id: string; name: string } }

type Note = {
  id: string
  title: string
  content: string | null
  type: 'NOTE' | 'LINK' | 'JOURNAL' | 'TOPIC'
  category: 'CS_FUNDAMENTALS' | 'TECHNOLOGY' | 'DAILY_JOURNAL' | 'GENERAL'
  url: string | null
  pinned: boolean
  createdAt: string
  updatedAt: string
  tags: Tag[]
}

const TYPE_LABELS: Record<Note['type'], string> = {
  NOTE: 'Note',
  LINK: 'Link',
  JOURNAL: 'Journal',
  TOPIC: 'Topic',
}

const TYPE_COLORS: Record<Note['type'], string> = {
  NOTE: '#3b82f6',
  LINK: '#8b5cf6',
  JOURNAL: '#f59e0b',
  TOPIC: '#10b981',
}

const CATEGORY_LABELS: Record<Note['category'], string> = {
  CS_FUNDAMENTALS: 'CS Fundamentals',
  TECHNOLOGY: 'Technology',
  DAILY_JOURNAL: 'Daily Journal',
  GENERAL: 'General',
}

export default function NoteCard({ note }: { note: Note }) {
  const router = useRouter()

  function handleClick() {
    if (note.type === 'LINK' && note.url) {
      window.open(note.url, '_blank', 'noopener,noreferrer')
    } else {
      router.push(`/notes/${note.id}`)
    }
  }

  const dateStr = new Date(note.updatedAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <article
      onClick={handleClick}
      className="group relative flex flex-col gap-3 p-5 rounded-xl cursor-pointer transition-all"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--accent)'
        e.currentTarget.style.background = 'var(--surface-hover)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.background = 'var(--surface)'
      }}
    >
      {note.pinned && (
        <Pin
          size={12}
          className="absolute top-4 right-4"
          style={{ color: 'var(--accent)' }}
        />
      )}

      <div className="flex items-start gap-2 flex-wrap">
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            background: `${TYPE_COLORS[note.type]}22`,
            color: TYPE_COLORS[note.type],
          }}
        >
          {TYPE_LABELS[note.type]}
        </span>
        <span
          className="text-xs px-2 py-0.5 rounded-full"
          style={{ background: 'var(--border)', color: 'var(--muted)' }}
        >
          {CATEGORY_LABELS[note.category]}
        </span>
      </div>

      <h3
        className="font-semibold text-sm leading-snug flex items-center gap-1.5 group-hover:text-emerald-400 transition-colors"
        style={{ color: 'var(--text)' }}
      >
        {note.title}
        {note.type === 'LINK' && note.url && (
          <ExternalLink size={12} style={{ color: 'var(--muted)' }} />
        )}
      </h3>

      {note.content && (
        <p
          className="text-xs leading-relaxed line-clamp-3"
          style={{ color: 'var(--muted)' }}
        >
          {note.content.replace(/[#*`]/g, '').slice(0, 200)}
        </p>
      )}

      {note.url && note.type === 'LINK' && (
        <p
          className="text-xs truncate"
          style={{ color: 'var(--muted)' }}
        >
          {new URL(note.url).hostname}
        </p>
      )}

      <div className="flex items-center justify-between mt-auto pt-1">
        <div className="flex flex-wrap gap-1">
          {note.tags.slice(0, 3).map(({ tag }) => (
            <span
              key={tag.id}
              className="text-xs px-1.5 py-0.5 rounded"
              style={{ background: 'var(--border)', color: 'var(--muted)' }}
            >
              #{tag.name}
            </span>
          ))}
          {note.tags.length > 3 && (
            <span
              className="text-xs"
              style={{ color: 'var(--muted)' }}
            >
              +{note.tags.length - 3}
            </span>
          )}
        </div>
        <time className="text-xs shrink-0" style={{ color: 'var(--muted)' }}>
          {dateStr}
        </time>
      </div>
    </article>
  )
}

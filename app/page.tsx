import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import SearchBar from '@/components/SearchBar'
import NoteCard from '@/components/NoteCard'

type SearchParams = Promise<{ q?: string; type?: string; category?: string }>

async function getNotes(q?: string, type?: string, category?: string) {
  return prisma.note.findMany({
    where: {
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { content: { contains: q, mode: 'insensitive' } },
              {
                tags: {
                  some: { tag: { name: { contains: q, mode: 'insensitive' } } },
                },
              },
            ],
          }
        : {}),
      ...(type ? { type: type as never } : {}),
      ...(category ? { category: category as never } : {}),
    },
    include: { tags: { include: { tag: true } } },
    orderBy: [{ pinned: 'desc' }, { updatedAt: 'desc' }],
    take: 100,
  })
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { q, type, category } = await searchParams
  const notes = await getNotes(q, type, category)

  const pinned = notes.filter((n) => n.pinned && !q)
  const rest = notes.filter((n) => !n.pinned || !!q)

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col gap-10">
      <div className="flex flex-col gap-6 items-center text-center">
        {!q && (
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              Your Knowledge Vault
            </h1>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              Notes · Topics · Links · Journal — all in one place
            </p>
          </div>
        )}
        <Suspense>
          <SearchBar initialQuery={q} />
        </Suspense>
      </div>

      {q && (
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          {notes.length} result{notes.length !== 1 ? 's' : ''} for{' '}
          <span style={{ color: 'var(--accent)' }}>&ldquo;{q}&rdquo;</span>
        </p>
      )}

      {!q && pinned.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
            Pinned
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pinned.map((note) => (
              <NoteCard key={note.id} note={note as never} />
            ))}
          </div>
        </section>
      )}

      {rest.length > 0 ? (
        <section className="flex flex-col gap-4">
          {!q && (
            <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
              Recent
            </h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rest.map((note) => (
              <NoteCard key={note.id} note={note as never} />
            ))}
          </div>
        </section>
      ) : (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <p className="text-4xl">📭</p>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            {q
              ? 'No results found. Try a different query.'
              : 'No entries yet. Hit "New Entry" to get started.'}
          </p>
        </div>
      )}
    </div>
  )
}

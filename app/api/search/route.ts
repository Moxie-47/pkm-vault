import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim()

  if (!q) return NextResponse.json([])

  const notes = await prisma.note.findMany({
    where: {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { content: { contains: q, mode: 'insensitive' } },
        { tags: { some: { tag: { name: { contains: q, mode: 'insensitive' } } } } },
      ],
    },
    include: { tags: { include: { tag: true } } },
    orderBy: [{ pinned: 'desc' }, { updatedAt: 'desc' }],
    take: 50,
  })

  return NextResponse.json(notes)
}

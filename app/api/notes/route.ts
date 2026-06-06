import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') as string | null
  const category = searchParams.get('category') as string | null
  const pinned = searchParams.get('pinned')

  const notes = await prisma.note.findMany({
    where: {
      ...(type && { type: type as never }),
      ...(category && { category: category as never }),
      ...(pinned !== null && { pinned: pinned === 'true' }),
    },
    include: { tags: { include: { tag: true } } },
    orderBy: [{ pinned: 'desc' }, { updatedAt: 'desc' }],
  })

  return NextResponse.json(notes)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { tags = [], ...data } = body

  const note = await prisma.note.create({
    data: {
      ...data,
      tags: {
        create: await Promise.all(
          (tags as string[])
            .map((t: string) => t.trim().toLowerCase())
            .filter(Boolean)
            .map(async (name: string) => {
              const tag = await prisma.tag.upsert({
                where: { name },
                update: {},
                create: { name },
              })
              return { tagId: tag.id }
            })
        ),
      },
    },
    include: { tags: { include: { tag: true } } },
  })

  return NextResponse.json(note, { status: 201 })
}

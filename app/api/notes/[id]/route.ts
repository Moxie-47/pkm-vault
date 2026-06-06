import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const note = await prisma.note.findUnique({
    where: { id },
    include: { tags: { include: { tag: true } } },
  })

  if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(note)
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const { tags, ...data } = body

  const note = await prisma.note.update({
    where: { id },
    data: {
      ...data,
      ...(tags !== undefined && {
        tags: {
          deleteMany: {},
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
      }),
    },
    include: { tags: { include: { tag: true } } },
  })

  return NextResponse.json(note)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await prisma.note.delete({ where: { id } })
  return new NextResponse(null, { status: 204 })
}

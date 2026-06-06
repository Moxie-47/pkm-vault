'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'

export type CreateNoteInput = {
  title: string
  content?: string
  type: 'NOTE' | 'LINK' | 'JOURNAL' | 'TOPIC'
  category: 'CS_FUNDAMENTALS' | 'TECHNOLOGY' | 'DAILY_JOURNAL' | 'GENERAL'
  url?: string
  pinned?: boolean
  tags?: string[]
}

export async function createNote(input: CreateNoteInput) {
  const { tags = [], ...data } = input

  const note = await prisma.note.create({
    data: {
      ...data,
      tags: {
        create: await Promise.all(
          tags
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
            .map(async (name) => {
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
  })

  revalidatePath('/')
  return note
}

export async function updateNote(id: string, input: Partial<CreateNoteInput>) {
  const { tags, ...data } = input

  const note = await prisma.note.update({
    where: { id },
    data: {
      ...data,
      ...(tags !== undefined && {
        tags: {
          deleteMany: {},
          create: await Promise.all(
            tags
              .map((t) => t.trim().toLowerCase())
              .filter(Boolean)
              .map(async (name) => {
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
  })

  revalidatePath('/')
  revalidatePath(`/notes/${id}`)
  return note
}

export async function togglePin(id: string, pinned: boolean) {
  await prisma.note.update({ where: { id }, data: { pinned } })
  revalidatePath('/')
}

export async function deleteNote(id: string) {
  await prisma.note.delete({ where: { id } })
  revalidatePath('/')
}

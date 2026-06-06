'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { deleteNote } from '@/app/actions'

export default function DeleteButton({ id }: { id: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm('Delete this entry permanently?')) return
    startTransition(async () => {
      await deleteNote(id)
      router.push('/')
    })
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-opacity hover:opacity-70 disabled:opacity-40"
      style={{ background: '#ef444422', color: '#ef4444' }}
    >
      <Trash2 size={13} />
      {isPending ? 'Deleting…' : 'Delete'}
    </button>
  )
}

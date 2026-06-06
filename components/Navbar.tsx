'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, BookOpen } from 'lucide-react'
import CreateModal from './CreateModal'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <nav
        className="sticky top-0 z-40 flex items-center justify-between px-6 py-4"
        style={{
          background: 'rgba(10,10,10,0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <Link href="/" className="flex items-center gap-2 font-semibold text-sm">
          <BookOpen size={18} style={{ color: 'var(--accent)' }} />
          <span style={{ color: 'var(--text)' }}>PKM Vault</span>
        </Link>

        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-80"
          style={{ background: 'var(--accent)', color: '#000' }}
        >
          <Plus size={15} />
          New Entry
        </button>
      </nav>

      {open && <CreateModal onClose={() => setOpen(false)} />}
    </>
  )
}
